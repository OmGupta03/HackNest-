import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  HiCodeBracket,
  HiGlobeAlt,
  HiVideoCamera,
  HiDocumentText,
  HiLockClosed,
  HiPencilSquare,
  HiArrowLeft,
  HiCheckCircle,
  HiSparkles,
} from 'react-icons/hi2';
import * as hackathonService from '../../../services/hackathonService';
import * as submissionService from '../../../services/submissionService';
import * as reviewService from '../../../services/reviewService';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import Badge from '../../../components/common/Badge';
import { useToast } from '../../../hooks/useToast';

const ReviewForm = () => {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [submission, setSubmission] = useState(null);
  const [criteria, setCriteria] = useState([]);
  const [scores, setScores] = useState({});
  const [comments, setComments] = useState('');
  const [isAlreadyLocked, setIsAlreadyLocked] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const subRes = await submissionService.getSubmissionById(submissionId);
        setSubmission(subRes.submission);

        const hackRes = await hackathonService.getHackathonById(subRes.submission.hackathon._id);
        const definedCriteria = hackRes.hackathon.judgingCriteria || [];
        setCriteria(definedCriteria);

        // Fetch existing review if judge already saved draft or submitted
        const assignedRes = await reviewService.getAssignedSubmissions();
        const currentAssigned = assignedRes.submissions.find((s) => s._id === submissionId);

        const initialScores = {};
        definedCriteria.forEach((c) => {
          initialScores[c.name] = 0;
        });

        if (currentAssigned && currentAssigned.existingReview) {
          const rev = currentAssigned.existingReview;
          rev.scores.forEach((s) => {
            initialScores[s.criterion] = s.marks;
          });
          setComments(rev.comments || '');
          setIsAlreadyLocked(Boolean(!rev.isDraft));
        }

        setScores(initialScores);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [submissionId]);

  const handleSliderChange = (criterionName, val, maxMarks) => {
    if (isAlreadyLocked) return;
    const num = Math.min(Math.max(Number(val), 0), maxMarks);
    setScores((prev) => ({ ...prev, [criterionName]: num }));
  };

  const totalScore = Object.values(scores).reduce((sum, v) => sum + v, 0);
  const maxPossible = criteria.reduce((sum, c) => sum + c.maxMarks, 0);

  const handleSave = async (isDraft = false) => {
    if (isDraft) setSavingDraft(true);
    else setSaving(true);
    setError('');

    try {
      const scoresArray = criteria.map((c) => ({
        criterion: c.name,
        marks: scores[c.name] || 0,
      }));

      await reviewService.submitReview({
        submissionId,
        scores: scoresArray,
        comments,
        isDraft,
      });

      showToast(
        isDraft ? 'Draft evaluation saved successfully!' : 'Evaluation locked and submitted!',
        'success'
      );

      navigate('/judge/dashboard');
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
      setSavingDraft(false);
    }
  };

  if (loading) return <Loader label="Loading project submission viewer & scoring rubric..." />;
  if (error && !submission)
    return <p className="text-red-600 dark:text-red-400 text-center py-12">{error}</p>;

  // Video embed helper
  const getVideoEmbedUrl = (link) => {
    if (!link) return null;
    if (link.includes('youtube.com/watch') || link.includes('youtu.be')) {
      const videoId = link.split('v=')[1] || link.split('/').pop();
      return `https://www.youtube.com/embed/${videoId.split('&')[0]}`;
    }
    return null;
  };

  const embedUrl = getVideoEmbedUrl(submission.demoVideoLink);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/judge/dashboard')}
          className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 cursor-pointer"
        >
          <HiArrowLeft /> Back to Judging Queue
        </button>

        <Badge variant={isAlreadyLocked ? 'success' : 'warning'}>
          {isAlreadyLocked ? 'Evaluation Locked & Finalized' : 'Interactive Rubric Active'}
        </Badge>
      </div>

      {/* Main Split-Screen Viewer Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANE: Project Inspector Viewer */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="p-6 space-y-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                Team {submission.team?.name}
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 leading-tight">
                {submission.projectName}
              </h1>
            </div>

            {/* Embedded Video Player or Fallback Banner */}
            {embedUrl ? (
              <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-md border border-slate-200 dark:border-slate-800 bg-black">
                <iframe
                  src={embedUrl}
                  title="Demo Video Preview"
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-center space-y-2">
                <HiVideoCamera className="text-3xl mx-auto text-slate-400" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {submission.demoVideoLink ? (
                    <a
                      href={submission.demoVideoLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-600 dark:text-brand-400 underline font-bold"
                    >
                      Open Video Demo Link →
                    </a>
                  ) : (
                    'No video link provided for this submission'
                  )}
                </p>
              </div>
            )}

            {/* Problem Statement & Solution */}
            <div className="space-y-3 pt-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Problem Statement:</h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                  {submission.problemStatement}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Solution Description:</h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                  {submission.solutionDescription}
                </p>
              </div>
            </div>

            {/* Tech Stack Pills */}
            {submission.techStack?.length > 0 && (
              <div className="pt-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Tech Stack Used:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {submission.techStack.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Link Buttons */}
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-3">
              <a
                href={submission.githubRepo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 transition"
              >
                <HiCodeBracket className="text-base" /> Inspect GitHub Repository
              </a>

              {submission.liveDemoUrl && (
                <a
                  href={submission.liveDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 transition"
                >
                  <HiGlobeAlt className="text-base" /> Launch Live Demo
                </a>
              )}
            </div>
          </Card>
        </div>

        {/* RIGHT PANE: Interactive Scoring Rubric */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-200/80 dark:border-slate-800 pb-4">
              <div>
                <h2 className="font-extrabold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                  <HiSparkles className="text-amber-500" /> Interactive Scoring Rubric
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Adjust sliders for each evaluation criterion.
                </p>
              </div>

              {/* Total Score Badge */}
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Score</span>
                <span className="text-2xl font-black font-mono text-brand-600 dark:text-brand-400">
                  {totalScore} <span className="text-xs text-slate-400">/ {maxPossible}</span>
                </span>
              </div>
            </div>

            {/* Criteria Sliders */}
            <div className="space-y-6">
              {criteria.map((c) => {
                const currentVal = scores[c.name] || 0;
                return (
                  <div key={c.name} className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-800 dark:text-slate-200">
                      <span>{c.name}</span>
                      <span className="font-mono text-brand-600 dark:text-brand-400 text-sm">
                        {currentVal} / {c.maxMarks} marks
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={c.maxMarks}
                        step={1}
                        value={currentVal}
                        disabled={isAlreadyLocked}
                        onChange={(e) => handleSliderChange(c.name, e.target.value, c.maxMarks)}
                        className="w-full accent-brand-600 cursor-pointer disabled:cursor-not-allowed"
                      />
                      <input
                        type="number"
                        min={0}
                        max={c.maxMarks}
                        value={currentVal}
                        disabled={isAlreadyLocked}
                        onChange={(e) => handleSliderChange(c.name, e.target.value, c.maxMarks)}
                        className="w-16 px-2 py-1 text-center font-mono font-bold text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Qualitative Feedback Text Area */}
            <div className="space-y-2 pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Qualitative Judge Feedback & Notes:
              </label>
              <textarea
                className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:bg-slate-100 dark:disabled:bg-slate-950"
                rows={4}
                disabled={isAlreadyLocked}
                placeholder="Provide detailed feedback on technical execution, UI polish, and architecture..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>

            {/* Save Draft vs Lock & Submit CTA buttons */}
            {!isAlreadyLocked ? (
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSave(true)}
                  disabled={saving || savingDraft}
                  className="gap-1.5 text-xs"
                >
                  <HiPencilSquare className="text-sm text-sky-500" /> Save Draft Evaluation
                </Button>

                <Button
                  size="sm"
                  onClick={() => handleSave(false)}
                  disabled={saving || savingDraft}
                  className="gap-1.5 text-xs shadow-lg shadow-brand-600/20"
                >
                  <HiLockClosed className="text-sm" /> Lock & Submit Final Score
                </Button>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 rounded-2xl text-xs font-bold text-center border border-emerald-200 dark:border-emerald-800 flex items-center justify-center gap-2">
                <HiCheckCircle className="text-base" /> This evaluation has been locked and submitted to organizers.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReviewForm;
