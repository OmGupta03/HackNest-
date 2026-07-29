import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as reviewService from '../../../services/reviewService';
import Card from '../../../components/common/Card';
import Loader from '../../../components/common/Loader';
import EmptyState from '../../../components/common/EmptyState';

const AssignedProjects = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await reviewService.getAssignedSubmissions();
        setSubmissions(res.submissions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <Loader />;
  if (submissions.length === 0) return <EmptyState message="No projects assigned to you yet." />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-6">Assigned Projects</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {submissions.map((s) => (
          <Card key={s._id} className="hover:border-slate-300 dark:hover:border-slate-700 transition flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">{s.projectName}</h3>
                {s.alreadyReviewed ? (
                  <span className="text-xs bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 px-2.5 py-0.5 rounded-full font-semibold">
                    Reviewed
                  </span>
                ) : (
                  <span className="text-xs bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 px-2.5 py-0.5 rounded-full font-semibold">
                    Pending Review
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Team: <span className="text-slate-800 dark:text-slate-200 font-medium">{s.team?.name}</span></p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Hackathon: <span className="text-brand-600 dark:text-brand-400 font-medium">{s.hackathon?.title}</span></p>
            </div>
            <Link to={`/judge/review/${s._id}`} className="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 text-sm font-medium transition">
              {s.alreadyReviewed ? 'View submission →' : 'Review now →'}
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AssignedProjects;
