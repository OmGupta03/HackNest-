import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { HiDocumentCheck, HiArrowRight, HiArrowUpTray } from 'react-icons/hi2';
import * as submissionService from '../../services/submissionService';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import { requiredRule, urlRule } from '../../utils/validators';

const STATUS_VARIANTS = {
  pending: 'neutral',
  under_review: 'warning',
  approved: 'success',
  rejected: 'danger',
};

const SubmissionPage = () => {
  const [searchParams] = useSearchParams();
  const hackathonId = searchParams.get('hackathonId');

  const [submission, setSubmission] = useState(null);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [screenshots, setScreenshots] = useState(null);
  const [presentationPdf, setPresentationPdf] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchSubmission = async () => {
    setLoading(true);
    try {
      const res = await submissionService.getMySubmission(hackathonId);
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
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hackathonId) fetchSubmission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hackathonId]);

  const onSubmit = async (data) => {
    setSaving(true);
    setError('');
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      if (!submission) {
        formData.append('teamId', team._id);
        formData.append('hackathonId', hackathonId);
      }
      if (screenshots) {
        Array.from(screenshots).forEach((file) => formData.append('screenshots', file));
      }
      if (presentationPdf) {
        formData.append('presentationPdf', presentationPdf);
      }

      if (submission) {
        await submissionService.updateSubmission(submission._id, formData);
      } else {
        await submissionService.createSubmission(formData);
      }
      await fetchSubmission();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!hackathonId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <PageHeader
          title="Project Submission"
          description="Submit your GitHub repository, live demo URL, and pitch deck for judging."
        />
        <EmptyState
          icon={HiDocumentCheck}
          title="No Hackathon Selected"
          message="Project submissions are linked to specific hackathons. Please pick a hackathon to submit your project."
          action={
            <Link to="/">
              <Button size="md">
                Browse Hackathons <HiArrowRight className="ml-1 text-xs" />
              </Button>
            </Link>
          }
        />
      </div>
    );
  }
  if (loading) return <Loader label="Fetching submission..." />;
  if (!team) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <PageHeader title="Project Submission" />
        <EmptyState
          icon={HiDocumentCheck}
          title="Team Registration Required"
          message="You need to join or create a team for this hackathon before submitting a project."
          action={
            <Link to={`/participant/team?hackathonId=${hackathonId}`}>
              <Button size="md">Go to Team Workspace</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader
        title="Project Submission"
        description={`Submitting as team "${team.name}"`}
        action={
          submission && (
            <Badge variant={STATUS_VARIANTS[submission.status] || 'neutral'} size="md" className="capitalize">
              {submission.status.replace('_', ' ')}
            </Badge>
          )
        }
      />

      {error && (
        <div className="p-4 mb-6 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 rounded-2xl flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input label="Project Name" placeholder="e.g. Sentinel AI" {...register('projectName', requiredRule('Project Name'))} error={errors.projectName?.message} />

          <Textarea
            label="Problem Statement"
            rows={3}
            placeholder="Describe the problem your project solves..."
            {...register('problemStatement', requiredRule('Problem Statement'))}
            error={errors.problemStatement?.message}
          />

          <Textarea
            label="Solution Description"
            rows={4}
            placeholder="Detail your solution, core features, and architectural design..."
            {...register('solutionDescription', requiredRule('Solution Description'))}
            error={errors.solutionDescription?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="GitHub Repository URL" placeholder="https://github.com/org/repo" {...register('githubRepo', urlRule('GitHub Repository URL', true))} error={errors.githubRepo?.message} />
            <Input label="Live Demo URL" placeholder="https://demo.app" {...register('liveDemoUrl', urlRule('Live Demo URL', false))} error={errors.liveDemoUrl?.message} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Tech Stack (comma-separated)" placeholder="React, Node.js, MongoDB, TensorFlow" {...register('techStack')} />
            <Input label="Demo Video Link" placeholder="https://youtube.com/watch?v=..." {...register('demoVideoLink', urlRule('Demo Video Link', false))} error={errors.demoVideoLink?.message} />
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">Presentation Deck (PDF)</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPresentationPdf(e.target.files[0])}
                className="text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 dark:file:bg-brand-950 file:text-brand-600 dark:file:text-brand-400 hover:file:bg-brand-100 cursor-pointer"
              />
            </div>
          </div>

          <Button type="submit" loading={saving} size="lg" className="w-full mt-4">
            {submission ? 'Update Project Submission' : 'Submit Final Project'} <HiArrowUpTray className="ml-1 text-base" />
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default SubmissionPage;
