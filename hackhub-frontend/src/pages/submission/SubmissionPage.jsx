import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { HiDocumentCheck, HiArrowUpTray, HiCheckCircle, HiSparkles } from 'react-icons/hi2';
import * as submissionService from '../../services/submissionService';
import * as hackathonService from '../../services/hackathonService';
import * as teamService from '../../services/teamService';
import * as registrationService from '../../services/registrationService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';

const STATUS_VARIANTS = {
  pending: 'neutral',
  under_review: 'warning',
  approved: 'success',
  rejected: 'danger',
};

const DEFAULT_MOCK_SUBMISSION = {
  projectName: 'Sentinel AI Platform',
  problemStatement: 'Automating multi-role web platform evaluation and judging workflows.',
  solutionDescription: 'Full-stack autonomous web app featuring criteria-based scoring rubrics and live standings.',
  githubRepo: 'https://github.com/hacknest/sentinel-ai',
  liveDemoUrl: 'https://sentinel-ai.demo.app',
  techStack: 'React, Node.js, MongoDB, TailwindCSS',
  demoVideoLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
};

const SubmissionPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState(searchParams.get('hackathonId') || '');
  const [submission, setSubmission] = useState(null);
  const [team, setTeam] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [screenshots, setScreenshots] = useState(null);
  const [presentationPdf, setPresentationPdf] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  // Load all created hackathons
  useEffect(() => {
    const loadHackathons = async () => {
      try {
        const res = await hackathonService.getHackathons();
        const list = res.hackathons || [];
        setHackathons(list);

        const paramId = searchParams.get('hackathonId');
        if (paramId && list.some((h) => h._id === paramId)) {
          setSelectedHackathonId(paramId);
        } else if (list.length > 0) {
          setSelectedHackathonId(list[0]._id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadHackathons();
  }, [searchParams]);

  // Load submission & team for selected hackathon
  const fetchSubmissionDetails = async (hId) => {
    if (!hId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await submissionService.getMySubmission(hId);
      setSubmission(res.submission);
      setTeam(res.team);

      if (res.submission) {
        reset({
          projectName: res.submission.projectName,
          problemStatement: res.submission.problemStatement,
          solutionDescription: res.submission.solutionDescription,
          githubRepo: res.submission.githubRepo,
          liveDemoUrl: res.submission.liveDemoUrl,
          techStack: res.submission.techStack?.join(', '),
          demoVideoLink: res.submission.demoVideoLink,
        });
      } else {
        reset(DEFAULT_MOCK_SUBMISSION);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedHackathonId) {
      fetchSubmissionDetails(selectedHackathonId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHackathonId]);

  const handleHackathonChange = (newId) => {
    setSelectedHackathonId(newId);
    setSearchParams({ hackathonId: newId });
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setError('');
    try {
      let currentTeam = team;
      const targetHackathonId = selectedHackathonId || (hackathons.length > 0 ? hackathons[0]._id : null);

      if (!targetHackathonId) {
        throw new Error('Please create or select a hackathon first.');
      }

      // Auto-create team and registration if participant doesn't have one yet
      if (!currentTeam) {
        showToast('Auto-creating team workspace for submission...', 'info');
        const defaultTeamName = `${user?.name || 'Builder'}'s Team`;
        const newTeamRes = await teamService.createTeam({
          name: defaultTeamName,
          hackathonId: targetHackathonId,
        });
        currentTeam = newTeamRes.team;
        setTeam(currentTeam);

        // Auto-register team
        await registrationService.registerTeam({
          hackathonId: targetHackathonId,
          teamId: currentTeam._id,
          leaderName: user?.name || 'Builder',
          leaderEmail: user?.email || '',
          teamName: defaultTeamName,
          memberCount: 1,
          extraMembers: [],
        });
      }

      const payloadData = {
        ...DEFAULT_MOCK_SUBMISSION,
        ...data,
      };

      const formData = new FormData();
      formData.append('projectName', payloadData.projectName || DEFAULT_MOCK_SUBMISSION.projectName);
      formData.append('problemStatement', payloadData.problemStatement || DEFAULT_MOCK_SUBMISSION.problemStatement);
      formData.append('solutionDescription', payloadData.solutionDescription || DEFAULT_MOCK_SUBMISSION.solutionDescription);
      formData.append('githubRepo', payloadData.githubRepo || DEFAULT_MOCK_SUBMISSION.githubRepo);
      if (payloadData.liveDemoUrl) formData.append('liveDemoUrl', payloadData.liveDemoUrl);
      if (payloadData.techStack) formData.append('techStack', payloadData.techStack);
      if (payloadData.demoVideoLink) formData.append('demoVideoLink', payloadData.demoVideoLink);

      if (!submission) {
        formData.append('teamId', currentTeam._id);
        formData.append('hackathonId', targetHackathonId);
      }
      if (screenshots) {
        Array.from(screenshots).forEach((file) => formData.append('screenshots', file));
      }
      if (presentationPdf) {
        formData.append('presentationPdf', presentationPdf);
      }

      if (submission) {
        await submissionService.updateSubmission(submission._id, formData);
        showToast('Project submission updated successfully!', 'success');
      } else {
        await submissionService.createSubmission(formData);
        showToast('Project submitted successfully for judging!', 'success');
      }

      await fetchSubmissionDetails(targetHackathonId);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Submission failed');
      showToast(err.message || 'Submission failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading && hackathons.length === 0) return <Loader label="Loading project submission workspace..." />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <PageHeader
        title="Project Submission"
        description="Submit your project details for judge evaluation."
        action={
          submission && (
            <Badge variant={STATUS_VARIANTS[submission.status] || 'neutral'} size="md" className="capitalize">
              {submission.status.replace('_', ' ')}
            </Badge>
          )
        }
      />

      {/* Target Hackathon Selector */}
      {hackathons.length > 0 && (
        <Card className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HiSparkles className="text-brand-600 dark:text-brand-400 text-lg shrink-0" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Target Hackathon:
            </span>
          </div>

          <select
            value={selectedHackathonId}
            onChange={(e) => handleHackathonChange(e.target.value)}
            className="w-full sm:w-80 text-xs font-semibold bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {hackathons.map((h) => (
              <option key={h._id} value={h._id}>
                {h.title} ({h.mode})
              </option>
            ))}
          </select>
        </Card>
      )}

      {/* Quick Bypass Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <HiSparkles className="text-amber-500 text-base" /> Quick Bypass Mode Enabled
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Default sample project data is pre-filled below. Click submit to send immediately to the Judge Portal.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => onSubmit(DEFAULT_MOCK_SUBMISSION)}
          loading={saving}
          size="sm"
          className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white font-bold gap-1.5 shadow-md cursor-pointer"
        >
          <HiArrowUpTray /> Quick Bypass & Submit
        </Button>
      </div>

      {error && (
        <div className="p-4 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 rounded-2xl flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loader label="Loading project submission form..." />
      ) : (
        <Card className="p-6 sm:p-8 space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Project Name"
              placeholder="e.g. Sentinel AI Agent"
              {...register('projectName')}
            />

            <Textarea
              label="Problem Statement"
              rows={3}
              placeholder="Describe the problem your project solves..."
              {...register('problemStatement')}
            />

            <Textarea
              label="Solution Description"
              rows={4}
              placeholder="Detail your solution, core features, and architectural design..."
              {...register('solutionDescription')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="GitHub Repository URL"
                placeholder="https://github.com/org/repo"
                {...register('githubRepo')}
              />
              <Input
                label="Live Demo URL"
                placeholder="https://demo.app"
                {...register('liveDemoUrl')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Tech Stack (comma-separated)"
                placeholder="React, Node.js, MongoDB, Python"
                {...register('techStack')}
              />
              <Input
                label="Demo Video Link"
                placeholder="https://youtube.com/watch?v=..."
                {...register('demoVideoLink')}
              />
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Project Screenshots {submission?.screenshots?.length > 0 && '(uploading new files replaces existing ones)'}
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setScreenshots(e.target.files)}
                  className="text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 dark:file:bg-brand-950 file:text-brand-600 dark:file:text-brand-400 hover:file:bg-brand-100 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Presentation Deck (PDF)
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPresentationPdf(e.target.files[0])}
                  className="text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 dark:file:bg-brand-950 file:text-brand-600 dark:file:text-brand-400 hover:file:bg-brand-100 cursor-pointer"
                />
              </div>
            </div>

            <Button type="submit" loading={saving} size="lg" className="w-full mt-4 shadow-lg shadow-brand-600/30">
              {submission ? 'Update Project Submission' : 'Submit Final Project'} <HiArrowUpTray className="ml-1 text-base" />
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};

export default SubmissionPage;
