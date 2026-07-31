import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiTrophy, HiSparkles, HiScale, HiEye, HiCheckCircle } from 'react-icons/hi2';
import * as reviewService from '../../../services/reviewService';
import * as leaderboardService from '../../../services/leaderboardService';
import Card from '../../../components/common/Card';
import Loader from '../../../components/common/Loader';
import EmptyState from '../../../components/common/EmptyState';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';

const RANK_BADGES = {
  1: { variant: 'warning', label: '🏆 1st Rank' },
  2: { variant: 'neutral', label: '🥈 2nd Rank' },
  3: { variant: 'neutral', label: '🥉 3rd Rank' },
};

const JudgeLeaderboardView = () => {
  const [assignedSubmissions, setAssignedSubmissions] = useState([]);
  const [hackathonsMap, setHackathonsMap] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [isUnpublished, setIsUnpublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAssigned = async () => {
      try {
        const res = await reviewService.getAssignedSubmissions();
        const subs = res.submissions || [];
        const hList = res.hackathons || [];
        setAssignedSubmissions(subs);
        setHackathonsMap(hList);

        if (hList.length > 0) {
          setSelectedHackathonId(hList[0]._id);
        }
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAssigned();
  }, []);

  useEffect(() => {
    if (!selectedHackathonId) return;
    const fetchRankings = async () => {
      setLoadingLeaderboard(true);
      setError('');
      try {
        const res = await leaderboardService.getLeaderboard(selectedHackathonId);
        setLeaderboard(res.leaderboard || []);
        setIsUnpublished(Boolean(res.isUnpublishedPreview));
      } catch (err) {
        setError(err.message);
        setLeaderboard([]);
      } finally {
        setLoadingLeaderboard(false);
      }
    };
    fetchRankings();
  }, [selectedHackathonId]);

  if (loading) return <Loader label="Loading assigned hackathon standings..." />;

  const selectedHackathon = hackathonsMap.find((h) => h._id === selectedHackathonId);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <PageHeader
        title="Judge Standings & Live Leaderboard"
        description="Inspect real-time team score rankings and review distributions across your assigned hackathons."
      />

      <Card className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <HiTrophy className="text-brand-600 dark:text-brand-400 text-xl" />
              Assigned Event Selector
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select a hackathon to view current criteria score averages and team rankings.
            </p>
          </div>

          {hackathonsMap.length > 0 && (
            <select
              value={selectedHackathonId}
              onChange={(e) => setSelectedHackathonId(e.target.value)}
              className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {hackathonsMap.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.title} ({h.mode})
                </option>
              ))}
            </select>
          )}
        </div>

        {isUnpublished && (
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/80 border border-amber-200 dark:border-amber-800/80 rounded-2xl flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 font-semibold">
            <HiSparkles className="text-base text-amber-500 shrink-0" />
            <span>Internal Judge Preview: Public participants cannot view these results until the organizer publishes official winners.</span>
          </div>
        )}

        {loadingLeaderboard ? (
          <Loader label="Calculating current team score averages..." />
        ) : error ? (
          <EmptyState icon={HiTrophy} title="Standings Unavailable" message={error} />
        ) : leaderboard.length === 0 ? (
          <EmptyState
            icon={HiScale}
            title="No Scored Submissions Yet"
            message="Start evaluating assigned team submissions to build the live leaderboard!"
          />
        ) : (
          <div className="space-y-4">
            {leaderboard.map((entry) => (
              <Card
                key={entry.submissionId}
                variant={entry.rank === 1 ? 'highlighted' : 'default'}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-base shadow-xs border ${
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
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{entry.teamName}</h3>
                      {RANK_BADGES[entry.rank] && (
                        <Badge variant={RANK_BADGES[entry.rank].variant}>{RANK_BADGES[entry.rank].label}</Badge>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">{entry.projectName}</p>
                  </div>
                </div>

                <div className="sm:text-right border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-3 sm:pt-0 w-full sm:w-auto flex sm:flex-col justify-between sm:justify-center items-center sm:items-end gap-2">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{entry.averageScore}</span>
                    <span className="text-xs text-slate-400 font-semibold">avg pts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {entry.reviewCount} review{entry.reviewCount !== 1 ? 's' : ''}
                    </span>
                    <Link to={`/judge/review/${entry.submissionId}`}>
                      <button className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer">
                        <HiEye /> Inspect
                      </button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default JudgeLeaderboardView;
