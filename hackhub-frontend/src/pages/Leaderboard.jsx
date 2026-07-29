import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { HiTrophy, HiArrowLeft, HiSparkles } from 'react-icons/hi2';
import * as leaderboardService from '../services/leaderboardService';
import Card from '../components/common/Card';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import Badge from '../components/common/Badge';

const RANK_CARD_VARIANTS = {
  1: 'highlighted',
  2: 'default',
  3: 'default',
};

const RANK_BADGES = {
  1: { variant: 'warning', label: '🏆 1st Place' },
  2: { variant: 'neutral', label: '🥈 2nd Place' },
  3: { variant: 'neutral', label: '🥉 3rd Place' },
};

const Leaderboard = () => {
  const { hackathonId } = useParams();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await leaderboardService.getLeaderboard(hackathonId);
        setLeaderboard(res.leaderboard);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [hackathonId]);

  if (loading) return <Loader label="Calculating leaderboard rankings..." />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader
        title="Official Event Leaderboard"
        description="Final project rankings computed from criteria-based judge evaluations."
        breadcrumbs={[
          { label: 'Hackathon Details', to: `/hackathons/${hackathonId}` },
          { label: 'Leaderboard' },
        ]}
      />

      {error ? (
        <EmptyState icon={HiTrophy} title="Leaderboard Unavailable" message={error} />
      ) : leaderboard.length === 0 ? (
        <EmptyState icon={HiTrophy} title="No Ranked Projects" message="Submissions have not been evaluated or published yet." />
      ) : (
        <div className="space-y-4">
          {leaderboard.map((entry) => (
            <Card
              key={entry.submissionId}
              variant={RANK_CARD_VARIANTS[entry.rank] || 'default'}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-xs border ${
                    entry.rank === 1
                      ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 border-amber-300'
                      : entry.rank === 2
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                      : entry.rank === 3
                      ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  #{entry.rank}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-snug">{entry.teamName}</h3>
                    {RANK_BADGES[entry.rank] && (
                      <Badge variant={RANK_BADGES[entry.rank].variant}>{RANK_BADGES[entry.rank].label}</Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-brand-600 dark:text-brand-400">{entry.projectName}</p>
                </div>
              </div>

              <div className="sm:text-right border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-3 sm:pt-0 w-full sm:w-auto flex sm:flex-col justify-between sm:justify-center items-center sm:items-end">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{entry.averageScore}</span>
                  <span className="text-xs text-slate-400 font-semibold">pts</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {entry.reviewCount} judge review{entry.reviewCount !== 1 ? 's' : ''}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
        <Link
          to={`/hackathons/${hackathonId}`}
          className="inline-flex items-center gap-2 text-brand-600 dark:text-brand-400 hover:underline text-sm font-semibold"
        >
          <HiArrowLeft /> Back to Hackathon Details
        </Link>
      </div>
    </div>
  );
};

export default Leaderboard;
