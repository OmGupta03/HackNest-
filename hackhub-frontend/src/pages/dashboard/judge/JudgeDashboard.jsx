import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiClipboardDocumentCheck,
  HiClock,
  HiCheckCircle,
  HiArrowRight,
  HiMagnifyingGlass,
  HiScale,
  HiPencilSquare,
  HiLockClosed,
} from 'react-icons/hi2';
import * as reviewService from '../../../services/reviewService';
import Card from '../../../components/common/Card';
import Loader from '../../../components/common/Loader';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Input from '../../../components/common/Input';
import Button from '../../../components/common/Button';

const JudgeDashboard = () => {
  const [submissions, setSubmissions] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, pending, draft, scored
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await reviewService.getAssignedSubmissions();
        setSubmissions(res.submissions || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <Loader label="Fetching assigned judging workload..." />;

  const completed = submissions.filter((s) => s.alreadyReviewed).length;
  const drafts = submissions.filter((s) => s.isDraft).length;
  const pending = submissions.length - completed - drafts;
  const progressPercentage = submissions.length > 0 ? Math.round((completed / submissions.length) * 100) : 0;

  const filteredSubmissions = submissions.filter((s) => {
    const matchesSearch =
      s.projectName.toLowerCase().includes(search.toLowerCase()) ||
      (s.team?.name || '').toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filterStatus === 'pending') return !s.alreadyReviewed && !s.isDraft;
    if (filterStatus === 'draft') return s.isDraft;
    if (filterStatus === 'scored') return s.alreadyReviewed;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <PageHeader
        title="Judge Evaluation Panel"
        description="Review assigned hackathon project submissions against predefined criteria rubrics."
      />

      {/* 1. Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card variant="interactive" className="p-5 text-center">
          <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 border border-brand-200/60 dark:border-brand-800/40 flex items-center justify-center text-xl shadow-xs">
            <HiClipboardDocumentCheck />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{submissions.length}</p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">Assigned Projects</p>
        </Card>

        <Card variant="interactive" className="p-5 text-center">
          <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40 flex items-center justify-center text-xl shadow-xs">
            <HiClock />
          </div>
          <p className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 tracking-tight">{pending}</p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">Pending Review</p>
        </Card>

        <Card variant="interactive" className="p-5 text-center">
          <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-sky-50 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400 border border-sky-200/60 dark:border-sky-800/40 flex items-center justify-center text-xl shadow-xs">
            <HiPencilSquare />
          </div>
          <p className="text-3xl font-extrabold text-sky-600 dark:text-sky-400 tracking-tight">{drafts}</p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">Draft Reviews</p>
        </Card>

        <Card variant="interactive" className="p-5 text-center">
          <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-center text-xl shadow-xs">
            <HiCheckCircle />
          </div>
          <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">{completed}</p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">Evaluation Locked</p>
        </Card>
      </div>

      {/* 2. Progress Bar Card */}
      <Card className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">Overall Evaluation Workload Completion</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {completed} of {submissions.length} assigned projects locked & submitted
            </p>
          </div>
          <Badge variant={progressPercentage === 100 ? 'success' : 'brand'}>
            {progressPercentage}% Completed
          </Badge>
        </div>

        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-brand-600 to-emerald-500 rounded-full transition-all duration-700 shadow-xs"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </Card>

      {/* 3. Assigned Projects Queue */}
      <Card className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <HiScale className="text-brand-600 dark:text-brand-400 text-xl" />
              Assigned Submissions Queue
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Search by project name or filter by evaluation state.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="w-full sm:w-64">
              <Input
                placeholder="Search project or team..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="!mb-0 text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {['all', 'pending', 'draft', 'scored'].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer transition-all ${
                    filterStatus === st
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredSubmissions.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-center py-8 text-sm">
            No assigned project submissions match your filter.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredSubmissions.map((sub) => (
              <Card key={sub._id} variant="interactive" className="p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="brand">{sub.hackathon?.title || 'Hackathon'}</Badge>
                    <Badge
                      variant={
                        sub.alreadyReviewed
                          ? 'success'
                          : sub.isDraft
                          ? 'warning'
                          : 'brand'
                      }
                    >
                      {sub.alreadyReviewed ? 'Evaluation Locked' : sub.isDraft ? 'Draft Saved' : 'Pending Review'}
                    </Badge>
                  </div>

                  <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-snug">{sub.projectName}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Team: <span className="text-slate-800 dark:text-slate-200 font-bold">{sub.team?.name || 'N/A'}</span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {sub.solutionDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400">
                    {sub.existingReview ? `Score: ${sub.existingReview.totalScore} pts` : 'Not scored'}
                  </span>

                  <Link to={`/judge/review/${sub._id}`}>
                    <Button size="sm" className="text-xs gap-1.5">
                      {sub.alreadyReviewed ? <HiLockClosed /> : <HiPencilSquare />}
                      {sub.alreadyReviewed ? 'Inspect Rubric' : sub.isDraft ? 'Continue Evaluation' : 'Score Rubric'}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default JudgeDashboard;
