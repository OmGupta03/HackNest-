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

const HackathonForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [bannerFile, setBannerFile] = useState(null);

  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { judgingCriteria: [{ name: '', maxMarks: 10 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'judgingCriteria' });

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
          mode: h.mode,
          venue: h.venue,
          startDate: h.startDate?.slice(0, 10),
          endDate: h.endDate?.slice(0, 10),
          registrationDeadline: h.registrationDeadline?.slice(0, 10),
          prizePool: h.prizePool,
          maxTeamSize: h.maxTeamSize,
          rules: h.rules,
          judgingCriteria: h.judgingCriteria?.length ? h.judgingCriteria : [{ name: '', maxMarks: 10 }],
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
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'judgingCriteria') {
          formData.append('judgingCriteria', JSON.stringify(value));
        } else if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });
      if (bannerFile) formData.append('bannerImage', bannerFile);

      if (isEdit) {
        await hackathonService.updateHackathon(id, formData);
        navigate(`/organizer/hackathons/${id}/manage`);
      } else {
        const res = await hackathonService.createHackathon(formData);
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
        description="Configure event tracks, registration timelines, team limits, and judging rubrics."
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
          <Input label="Title" placeholder="e.g. National Cyber AI Hackathon 2026" {...register('title', requiredRule('Title'))} error={errors.title?.message} />

          <Textarea
            label="Description"
            rows={4}
            placeholder="Describe the hackathon objectives, tracks, and scope..."
            {...register('description', requiredRule('Description'))}
            error={errors.description?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Theme" placeholder="e.g. Artificial Intelligence" {...register('theme', requiredRule('Theme'))} error={errors.theme?.message} />

            <Select
              label="Competition Mode"
              {...register('mode', { required: true })}
            >
              <option value="online">Online Virtual Event</option>
              <option value="offline">Offline In-Person Event</option>
            </Select>
          </div>

          <Input label="Venue (if offline)" placeholder="e.g. Main Auditorium, Tech Campus" {...register('venue')} />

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

          <Textarea
            label="Rules & Guidelines"
            rows={3}
            placeholder="Eligibility criteria, code of conduct, submission format..."
            {...register('rules')}
          />

          {/* Dynamic judging criteria */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">Judging Rubric & Criteria</label>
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
                      {...register(`judgingCriteria.${index}.name`, requiredRule('Criterion Name'))}
                    />
                  </div>
                  <div className="w-28">
                    <input
                      type="number"
                      min={1}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/80 text-sm text-center"
                      placeholder="Max marks"
                      {...register(`judgingCriteria.${index}.maxMarks`, positiveNumberRule('Max Marks'))}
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

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">Banner Artwork</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setBannerFile(e.target.files[0])}
              className="text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 dark:file:bg-brand-950 file:text-brand-600 dark:file:text-brand-400 hover:file:bg-brand-100 dark:hover:file:bg-brand-900 transition-colors cursor-pointer"
            />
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
