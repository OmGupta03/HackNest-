import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  HiBookmark,
  HiTrophy,
  HiCalendar,
  HiUserGroup,
  HiScale,
  HiArrowRight,
  HiCheckCircle,
} from 'react-icons/hi2';
import * as hackathonService from '../../services/hackathonService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import CountdownTimer from '../../components/common/CountdownTimer';

const HackathonDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const fetchHackathon = async () => {
      try {
        const res = await hackathonService.getHackathonById(id);
        setHackathon(res.hackathon);

        // Check bookmark status
        const saved = JSON.parse(localStorage.getItem('bookmarked_hackathons') || '[]');
        setIsBookmarked(saved.includes(id));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHackathon();
  }, [id]);

  const toggleBookmark = () => {
    const saved = JSON.parse(localStorage.getItem('bookmarked_hackathons') || '[]');
    let updated;
    if (saved.includes(id)) {
      updated = saved.filter((bId) => bId !== id);
      showToast('Removed from bookmarks', 'info');
      setIsBookmarked(false);
    } else {
      updated = [...saved, id];
      showToast('Added to bookmarked hackathons!');
      setIsBookmarked(true);
    }
    localStorage.setItem('bookmarked_hackathons', JSON.stringify(updated));
  };

  if (loading) return <Loader label="Loading hackathon details..." />;
  if (error) return <p className="text-center text-red-500 dark:text-red-400 py-16">{error}</p>;
  if (!hackathon) return null;

  const baseUrl = import.meta.env.VITE_API_URL.replace('/api', '');

  const isRegistrationDeadlinePassed =
    hackathon.registrationDeadline &&
    new Date(hackathon.registrationDeadline).getTime() <= Date.now();

  const isRegistrationOpen =
    hackathon.registrationStatus === 'open' && !isRegistrationDeadlinePassed;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader
        breadcrumbs={[
          { label: 'Hackathons', to: '/hackathons' },
          { label: hackathon.title },
        ]}
      />

      {hackathon.bannerImage && (
        <img
          src={`${baseUrl}${hackathon.bannerImage}`}
          alt={hackathon.title}
          className="w-full h-80 object-cover rounded-3xl mb-8 border border-slate-200/80 dark:border-slate-800 shadow-xl"
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{hackathon.title}</h1>
            <button
              onClick={toggleBookmark}
              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Hackathon'}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <HiBookmark className="text-xl" />
            </button>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="brand">{hackathon.theme}</Badge>
            <Badge variant={hackathon.mode === 'online' ? 'success' : 'info'}>{hackathon.mode}</Badge>
            {hackathon.venue && <span className="text-xs text-slate-500 dark:text-slate-400">📍 {hackathon.venue}</span>}
          </div>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2.5">
          <Badge variant={isRegistrationOpen ? 'success' : 'danger'} size="md">
            Registration {isRegistrationOpen ? 'open' : 'closed'}
          </Badge>
          <div className="flex items-center gap-3 text-xs">
            <Link to={`/leaderboard/${hackathon._id}`} className="text-brand-600 dark:text-brand-400 hover:underline font-semibold flex items-center gap-1">
              <HiTrophy className="text-base" /> Leaderboard →
            </Link>
          </div>
        </div>
      </div>

      <Card className="mb-8">
        {isRegistrationOpen ? (
          <CountdownTimer targetDate={hackathon.registrationDeadline} label="Registration closes in" />
        ) : (
          <CountdownTimer targetDate={hackathon.startDate} label="Hackathon starts in" />
        )}
      </Card>

      <Card className="mb-8">
        <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-3">About the Event</h2>
        <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">{hackathon.description}</p>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Start Date</p>
          <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{new Date(hackathon.startDate).toLocaleDateString()}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">End Date</p>
          <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{new Date(hackathon.endDate).toLocaleDateString()}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Deadline</p>
          <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{new Date(hackathon.registrationDeadline).toLocaleDateString()}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Max Team Size</p>
          <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{hackathon.maxTeamSize} Members</p>
        </Card>
      </div>

      {hackathon.prizePool && (
        <Card variant="highlighted" className="mb-8">
          <h2 className="font-bold text-base text-slate-900 dark:text-white mb-1">Total Prize Pool</h2>
          <p className="text-brand-600 dark:text-brand-400 font-extrabold text-2xl tracking-tight">{hackathon.prizePool}</p>
        </Card>
      )}

      {hackathon.rules && (
        <Card className="mb-8">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-3">Rules & Guidelines</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">{hackathon.rules}</p>
        </Card>
      )}

      {hackathon.judgingCriteria?.length > 0 && (
        <Card className="mb-8">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Judging Criteria</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {hackathon.judgingCriteria.map((c) => (
              <div key={c.name} className="flex justify-between items-center text-sm py-2.5">
                <span className="text-slate-800 dark:text-slate-200 font-medium">{c.name}</span>
                <Badge variant="brand">{c.maxMarks} marks</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Action area */}
      <Card variant="highlighted" className="p-8 text-center sm:text-left">
        {!user && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Want to compete in this event?</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Log in as a participant to form a team and lock in registration.</p>
            </div>
            <Link to="/login">
              <Button size="md">Log In to Register</Button>
            </Link>
          </div>
        )}
        {user?.role === 'participant' && isRegistrationOpen && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Registration is active!</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Fill out your team registration form to enter this event.</p>
            </div>
            <Link to={`/participant/team?hackathonId=${hackathon._id}&register=true`}>
              <Button size="lg" className="w-full sm:w-auto shadow-lg shadow-brand-600/30">
                Register Now <HiArrowRight className="ml-1 text-base" />
              </Button>
            </Link>
          </div>
        )}
        {user?.role === 'participant' && !isRegistrationOpen && (
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {isRegistrationDeadlinePassed
              ? 'Registration deadline has passed for this hackathon.'
              : 'Registration is currently closed for this hackathon.'}
          </p>
        )}
        {user && user.role !== 'participant' && (
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">You are logged in as an {user.role}. Only participant accounts can register for hackathons.</p>
        )}
      </Card>
    </div>
  );
};

export default HackathonDetails;
