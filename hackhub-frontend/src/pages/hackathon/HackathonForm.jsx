import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { HiPlus, HiTrash, HiArrowRight } from 'react-icons/hi2';
import * as hackathonService from '../../services/hackathonService';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import { requiredRule, positiveNumberRule } from '../../utils/validators';

const DEFAULT_CRITERIA = [
  { name: 'Innovation', maxMarks: 30 },
  { name: 'Technical Execution', maxMarks: 30 },
  { name: 'UI/UX Polish', maxMarks: 20 },
  { name: 'Presentation', maxMarks: 20 },
];

const HackathonForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const { register, control, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      mode: 'online',
      maxTeamSize: 4,
      judgingCriteria: DEFAULT_CRITERIA,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'judgingCriteria' });
  const selectedMode = watch('mode');

  useEffect(() => {
    if (!isEdit) return;
    const fetchHackathon = async () => {
      try {
        const res = await hackathonService.getHackathonById(id);
        const h = res.hackathon;
        reset({
          title: h.title,
          description: h.description,
          theme: h.theme,
          mode: h.mode || 'online',
          venue: h.venue || '',
          startDate: h.startDate?.slice(0, 10),
          endDate: h.endDate?.slice(0, 10),
          registrationDeadline: h.registrationDeadline?.slice(0, 10),
          prizePool: h.prizePool || '',
          maxTeamSize: h.maxTeamSize || 4,
          judgingCriteria: h.judgingCriteria?.length ? h.judgingCriteria : DEFAULT_CRITERIA,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHackathon();
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...data,
        maxTeamSize: data.maxTeamSize ? Number(data.maxTeamSize) : 4,
        judgingCriteria: data.judgingCriteria?.length
          ? data.judgingCriteria.filter((c) => c.name && c.maxMarks)
          : DEFAULT_CRITERIA,
      };

      if (!payload.judgingCriteria || payload.judgingCriteria.length === 0) {
        payload.judgingCriteria = DEFAULT_CRITERIA;
      }

      if (isEdit) {
        await hackathonService.updateHackathon(id, payload);
        navigate(`/organizer/hackathons/${id}/manage`);
      } else {
        const res = await hackathonService.createHackathon(payload);
        navigate(`/organizer/hackathons/${res.hackathon._id}/manage`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Fetching hackathon details..." />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader
        title={isEdit ? 'Edit Hackathon Details' : 'Host a New Hackathon'}
        description="Fill in the basic event details, schedule, and prize info to launch your hackathon."
        breadcrumbs={[
          { label: 'My Hackathons', to: '/organizer/hackathons' },
          { label: isEdit ? 'Edit' : 'Create' },
        ]}
      />

      {error && (
        <div className="p-4 mb-6 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 rounded-2xl flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            label="Hackathon Title"
            placeholder="e.g. National Cyber AI Hackathon 2026"
            {...register('title', requiredRule('Title'))}
            error={errors.title?.message}
          />

          <Textarea
            label="Description & Event Overview"
            rows={4}
            placeholder="Describe the hackathon objectives, tracks, eligibility, and rules..."
            {...register('description', requiredRule('Description'))}
            error={errors.description?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Theme / Domain"
              placeholder="e.g. Artificial Intelligence, Web3"
              {...register('theme', requiredRule('Theme'))}
              error={errors.theme?.message}
            />

            <Select label="Competition Mode" {...register('mode', { required: true })}>
              <option value="online">Online Virtual Event</option>
              <option value="offline">Offline In-Person Event</option>
            </Select>
          </div>

          {selectedMode === 'offline' && (
            <Input
              label="Physical Venue Location"
              placeholder="e.g. Main Auditorium, Tech Campus, Building B"
              {...register('venue', requiredRule('Venue for offline event'))}
              error={errors.venue?.message}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Start Date" type="date" {...register('startDate', requiredRule('Start Date'))} error={errors.startDate?.message} />
            <Input label="End Date" type="date" {...register('endDate', requiredRule('End Date'))} error={errors.endDate?.message} />
            <Input
              label="Registration Deadline"
              type="date"
              {...register('registrationDeadline', {
                required: 'Registration deadline is required',
                validate: (value, formValues) =>
                  !formValues.startDate || new Date(value) <= new Date(formValues.startDate) ||
                  'Must be on or before the start date',
              })}
              error={errors.registrationDeadline?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Prize Pool" placeholder="e.g. $10,000 Total Prizes" {...register('prizePool')} />
            <Input label="Max Team Size" type="number" min={1} {...register('maxTeamSize', positiveNumberRule('Max Team Size'))} error={errors.maxTeamSize?.message} />
          </div>

          {/* Judging Rubric */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">Judging Rubric & Criteria</label>
                <p className="text-[11px] text-slate-400">Default evaluation criteria are pre-configured below. Customize as needed.</p>
              </div>
              <button
                type="button"
                onClick={() => append({ name: '', maxMarks: 10 })}
                className="text-brand-600 dark:text-brand-400 hover:underline text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <HiPlus /> Add Criterion
              </button>
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-3 items-center bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                  <div className="flex-1">
                    <input
                      className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/80 text-sm"
                      placeholder="Criterion name (e.g. Innovation)"
                      {...register(`judgingCriteria.${index}.name`)}
                    />
                  </div>
                  <div className="w-28">
                    <input
                      type="number"
                      min={1}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/80 text-sm text-center"
                      placeholder="Max marks"
                      {...register(`judgingCriteria.${index}.maxMarks`, { valueAsNumber: true })}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors cursor-pointer rounded-lg"
                    title="Remove criterion"
                  >
                    <HiTrash className="text-lg" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <Button type="submit" loading={saving} size="lg" className="w-full mt-6">
            {isEdit ? 'Save Hackathon Changes' : 'Publish Hackathon Event'} <HiArrowRight className="ml-1 text-base" />
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default HackathonForm;
