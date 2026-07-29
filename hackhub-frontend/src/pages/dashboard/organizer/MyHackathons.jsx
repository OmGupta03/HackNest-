import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
import * as hackathonService from '../../../services/hackathonService';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import EmptyState from '../../../components/common/EmptyState';

const MyHackathons = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = user?.id || user?._id;

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await hackathonService.getHackathons({});
        setHackathons(
          res.hackathons.filter((h) => {
            const orgId = h.organizer?._id || h.organizer;
            return orgId === userId;
          })
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (userId) {
      fetch();
    }
  }, [userId]);

  const handleDelete = async (id) => {
    const ok = await confirm({ title: 'Delete hackathon', message: 'Delete this hackathon permanently?', danger: true });
    if (!ok) return;
    try {
      await hackathonService.deleteHackathon(id);
      setHackathons((prev) => prev.filter((h) => h._id !== id));
      showToast('Hackathon deleted');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">My Hackathons</h1>
      </div>

      {hackathons.length === 0 ? (
        <EmptyState message="You haven't created any hackathons yet." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hackathons.map((h) => (
            <Card key={h._id} className="flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-1">{h.title}</h3>
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mb-4 capitalize">
                  {h.status} · Registration {h.registrationStatus}
                </p>
              </div>
              <div className="flex gap-4 text-sm pt-3 border-t border-slate-200 dark:border-slate-800">
                <Link to={`/organizer/hackathons/${h._id}/manage`} className="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 font-medium">
                  Manage →
                </Link>
                <Link to={`/organizer/hackathons/${h._id}/edit`} className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium">
                  Edit
                </Link>
                <button onClick={() => handleDelete(h._id)} className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium cursor-pointer">
                  Delete
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyHackathons;
