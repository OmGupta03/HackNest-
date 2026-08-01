import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiClipboardDocumentCheck,
  HiClock,
  HiCheckCircle,
  HiStar,
  HiLockClosed,
  HiTrophy,
  HiMegaphone,
  HiMagnifyingGlass,
} from 'react-icons/hi2';
import * as reviewService from '../../../services/reviewService';
import Card from '../../../components/common/Card';
import Loader from '../../../components/common/Loader';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';
import WinnerAnnouncementWizard from '../../../components/dashboard/WinnerAnnouncementWizard';
import { useToast } from '../../../hooks/useToast';

const JudgeDashboard = () => {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [search, setSearch] = useState('');
  const [activeHackathonId, setActiveHackathonId] = useState('all');
  const [activeStatus, setActiveStatus] = useState('all'); // all, pending, scored
  const [winnerWizardHackathon, setWinnerWizardHackathon] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchWorkload = async () => {
    try {
      const res = await reviewService.getAssignedSubmissions();
      setSubmissions(res.submissions || []);
      setHackathons(res.hackathons || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkload();
  }, []);

  const handlePublishWinnersSubmit = async (winners) => {
    if (!winnerWizardHackathon) return;
    try {
      await reviewService.publishJudgeWinners(winnerWizardHackathon._id, winners);
      showToast('Winner selection published successfully!', 'success');
      setWinnerWizardHackathon(null);
      fetchWorkload();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Loader label="Loading judge evaluation portal..." />;

  const completedCount = submissions.filter((s) => s.alreadyReviewed).length;
  const pendingCount = submissions.length - completedCount;

  const filteredSubmissions = submissions.filter((s) => {
    const matchesSearch =
      s.projectName.toLowerCase().includes(search.toLowerCase()) ||
      (s.team?.name || '').toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (activeHackathonId !== 'all') {
      const hId = s.hackathon?._id || s.hackathon;
      if (hId !== activeHackathonId) return false;
    }

    if (activeStatus === 'pending') return !s.alreadyReviewed;
    if (activeStatus === 'scored') return s.alreadyReviewed;
    return true;
  });

  const selectedHackathonObj = hackathons.find((h) => h._id === activeHackathonId) || hackathons[0];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-fade-in">
      {/* 1. Header & Primary Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <PageHeader
          title="Judge Evaluation Panel"
          description="Select a hackathon, review project submissions, and give marks."
          className="!mb-0"
        />
        <div className="flex items-center gap-3 shrink-0">
          <Link to="/judge/leaderboard">
            <Button variant="outline" size="md" className="gap-2">
              <HiTrophy className="text-amber-500 text-lg" /> Live Standings
            </Button>
          </Link>

          {selectedHackathonObj && (
            <Button
              size="md"
              onClick={() => setWinnerWizardHackathon(selectedHackathonObj)}
              className="gap-2 shadow-md shadow-brand-600/20"
            >
              <HiMegaphone className="text-lg" /> Declare Event Winners
            </Button>
          )}
        </div>
      </div>

      {/* 2. Simple Metrics Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="interactive" className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 border border-brand-200/60 dark:border-brand-800/40 flex items-center justify-center text-2xl shrink-0">
            <HiClipboardDocumentCheck />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{submissions.length}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Submissions</p>
          </div>
        </Card>

        <Card variant="interactive" className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40 flex items-center justify-center text-2xl shrink-0">
            <HiClock />
          </div>
          <div>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400">{pendingCount}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Pending Evaluation</p>
          </div>
        </Card>

        <Card variant="interactive" className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-center text-2xl shrink-0">
            <HiCheckCircle />
          </div>
          <div>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{completedCount}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Scores Locked</p>
          </div>
        </Card>
      </div>

      {/* 3. Event Selector Tabs */}
      {hackathons.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Select Hackathon Event:
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setActiveHackathonId('all')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                activeHackathonId === 'all'
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-brand-300'
              }`}
            >
              All Events ({submissions.length})
            </button>

            {hackathons.map((h) => {
              const hCount = submissions.filter((s) => s.hackathon?._id === h._id || s.hackathon === h._id).length;
              return (
                <button
                  key={h._id}
                  onClick={() => setActiveHackathonId(h._id)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    activeHackathonId === h._id
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-brand-300'
                  }`}
                >
                  {h.title} ({hCount})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Search & Filter Bar */}
      <Card className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-80 relative">
          <Input
            placeholder="Search team or project name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="!mb-0 text-xs pl-9"
          />
          <HiMagnifyingGlass className="absolute left-3 top-3 text-slate-400 text-base" />
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold text-slate-400 mr-1">Status:</span>
          {['all', 'pending', 'scored'].map((st) => (
            <button
              key={st}
              onClick={() => setActiveStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                activeStatus === st
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {st === 'all' ? 'All Submissions' : st === 'pending' ? 'Pending Review' : 'Evaluated'}
            </button>
          ))}
        </div>
      </Card>

      {/* 5. Project Submissions Grid */}
      {filteredSubmissions.length === 0 ? (
        <Card className="p-10 text-center space-y-4 border-dashed border-2 border-slate-200 dark:border-slate-800">
          {selectedHackathonObj ? (
            <div className="max-w-md mx-auto space-y-3">
              <Badge variant="brand">{selectedHackathonObj.title}</Badge>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Event Monitored</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                This event is active on your Judge panel. Project submissions submitted by participants will appear here automatically for evaluation.
              </p>
              {selectedHackathonObj.judgingCriteria && selectedHackathonObj.judgingCriteria.length > 0 && (
                <div className="pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Judging Criteria Configured:</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {selectedHackathonObj.judgingCriteria.map((c, i) => (
                      <span key={i} className="text-[11px] bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg font-semibold text-slate-700 dark:text-slate-300">
                        {c.name} ({c.maxMarks} pts)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-base font-bold text-slate-800 dark:text-slate-200">No project submissions found.</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select a hackathon event tab above or clear your search filters.
              </p>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSubmissions.map((sub) => (
            <Card key={sub._id} variant="interactive" className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <Badge variant="brand">{sub.hackathon?.title || 'Hackathon'}</Badge>
                  <Badge variant={sub.alreadyReviewed ? 'success' : 'warning'}>
                    {sub.alreadyReviewed ? 'Score Locked' : 'Pending Evaluation'}
                  </Badge>
                </div>

                <div>
                  <h3 className="font-extrabold text-xl text-slate-900 dark:text-white leading-snug">{sub.projectName}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
                    Submitted by: <span className="text-slate-900 dark:text-slate-100 font-bold">{sub.team?.name || 'Team Workspace'}</span>
                  </p>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {sub.solutionDescription}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                  <HiStar className="text-amber-400 text-sm" />
                  {sub.existingReview ? `${sub.existingReview.totalScore} pts assigned` : 'Not evaluated'}
                </div>

                <Link to={`/judge/review/${sub._id}`}>
                  <Button
                    size="sm"
                    variant={sub.alreadyReviewed ? 'outline' : 'primary'}
                    className="text-xs font-bold gap-1.5 shadow-md"
                  >
                    {sub.alreadyReviewed ? <HiLockClosed /> : <HiStar className="text-amber-400" />}
                    {sub.alreadyReviewed ? 'View Evaluation' : 'Grade Team & Give Marks'}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Winner Announcement Wizard Modal */}
      {winnerWizardHackathon && (
        <WinnerAnnouncementWizard
          hackathon={winnerWizardHackathon}
          submissions={submissions.filter(
            (s) => s.hackathon?._id === winnerWizardHackathon._id || s.hackathon === winnerWizardHackathon._id
          )}
          onPublish={handlePublishWinnersSubmit}
          onClose={() => setWinnerWizardHackathon(null)}
        />
      )}
    </div>
  );
};

export default JudgeDashboard;
