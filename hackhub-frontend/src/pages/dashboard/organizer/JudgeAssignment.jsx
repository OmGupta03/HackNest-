import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiScale,
  HiCheck,
  HiPlusCircle,
  HiMagnifyingGlass,
  HiXMark,
  HiUserPlus
} from 'react-icons/hi2';
import * as userService from '../../../services/userService';
import * as hackathonService from '../../../services/hackathonService';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import PageHeader from '../../../components/common/PageHeader';
import Input from '../../../components/common/Input';
import { useToast } from '../../../hooks/useToast';

const JudgeAssignment = () => {
  const { showToast } = useToast();

  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState('');
  const [allJudges, setAllJudges] = useState([]);
  const [judgeSearch, setJudgeSearch] = useState('');

  // Modals & Forms
  const [showAddModal, setShowAddModal] = useState(false);
  const [newJudgeName, setNewJudgeName] = useState('');
  const [newJudgeEmail, setNewJudgeEmail] = useState('');
  const [newJudgePassword, setNewJudgePassword] = useState('password123'); // prefilled default

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [hackathonsRes, judgesRes] = await Promise.all([
        hackathonService.getOrganizerHackathons(),
        userService.getJudgesList(),
      ]);

      const fetchedHackathons = (hackathonsRes.hackathons || []).filter(h => h.status !== 'completed');
      setHackathons(fetchedHackathons);
      setAllJudges(judgesRes.judges || []);

      if (fetchedHackathons.length > 0 && !selectedHackathonId) {
        setSelectedHackathonId(fetchedHackathons[0]._id);
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to load page data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssignJudgeToggle = async (judgeId) => {
    if (!selectedHackathonId) {
      showToast('Please select a hackathon first', 'warning');
      return;
    }
    const target = hackathons.find((h) => h._id === selectedHackathonId);
    if (!target) return;

    const currentlyAssigned = target.assignedJudges
      ? target.assignedJudges.some((j) => (j._id || j) === judgeId)
      : false;

    const existingJudgeIds = target.assignedJudges
      ? target.assignedJudges.map((j) => j._id || j)
      : [];

    const updatedJudgeIds = currentlyAssigned
      ? existingJudgeIds.filter((id) => id !== judgeId)
      : [...existingJudgeIds, judgeId];

    setActionLoading(true);
    try {
      await hackathonService.assignJudges(selectedHackathonId, updatedJudgeIds);
      showToast(currentlyAssigned ? 'Judge unassigned' : 'Judge assigned to hackathon!', 'success');
      
      // Update local state by refetching hackathons
      const hackathonsRes = await hackathonService.getOrganizerHackathons();
      setHackathons((hackathonsRes.hackathons || []).filter(h => h.status !== 'completed'));
    } catch (err) {
      showToast(err.message || 'Failed to assign judge', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddJudgeSubmit = async (e) => {
    e.preventDefault();
    if (!newJudgeName.trim() || !newJudgeEmail.trim() || !newJudgePassword.trim()) {
      showToast('All fields are required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await userService.createJudge({
        name: newJudgeName.trim(),
        email: newJudgeEmail.trim().toLowerCase(),
        password: newJudgePassword,
      });

      showToast('Judge account created successfully!', 'success');
      
      // Reset form & close modal
      setNewJudgeName('');
      setNewJudgeEmail('');
      setNewJudgePassword('password123');
      setShowAddModal(false);

      // Refresh judges list
      const judgesRes = await userService.getJudgesList();
      setAllJudges(judgesRes.judges || []);
    } catch (err) {
      showToast(err.message || 'Failed to create judge account', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading judge configurations..." />;

  const selectedHackathon = hackathons.find((h) => h._id === selectedHackathonId) || hackathons[0];

  const filteredJudges = allJudges.filter((j) =>
    j.name.toLowerCase().includes(judgeSearch.toLowerCase()) ||
    j.email.toLowerCase().includes(judgeSearch.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header section with Add New Judge button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div>
          <PageHeader
            title="Judge Assignment & Evaluation Matrix"
            description="Manually register custom judges and allocate them to your hackathons to run rubrics."
            className="!mb-0"
          />
        </div>
        <Button onClick={() => setShowAddModal(true)} className="shadow-lg shadow-brand-600/30 gap-2 shrink-0">
          <HiUserPlus className="text-xl" /> Add New Judge
        </Button>
      </div>

      <Card className="p-6 space-y-6">
        {/* Filters: Hackathon select & Judge search */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 whitespace-nowrap">
              Target Event:
            </span>
            {hackathons.length === 0 ? (
              <span className="text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3.5 py-2 border border-amber-500/20 rounded-xl">
                ⚠️ Create a Hackathon to assign judges
              </span>
            ) : (
              <select
                value={selectedHackathonId}
                onChange={(e) => setSelectedHackathonId(e.target.value)}
                className="w-full sm:w-72 text-sm font-semibold bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/80 transition-all cursor-pointer"
              >
                {hackathons.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="w-full sm:w-64 flex items-center relative">
            <HiMagnifyingGlass className="absolute left-3.5 text-slate-400 dark:text-slate-500 text-base" />
            <Input
              placeholder="Search available judges..."
              value={judgeSearch}
              onChange={(e) => setJudgeSearch(e.target.value)}
              className="!mb-0 text-xs pl-10 w-full"
            />
          </div>
        </div>

        {/* Judges Grid */}
        {filteredJudges.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-center py-10 text-sm font-medium">
            No judges found on this platform yet. Click "Add New Judge" to create one.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredJudges.map((j) => {
              const isAssigned = selectedHackathon?.assignedJudges
                ? selectedHackathon.assignedJudges.some((aj) => (aj._id || aj) === j._id)
                : false;

              return (
                <div
                  key={j._id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3 transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-600/80"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{j.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{j.email}</p>
                  </div>
                  <Button
                    variant={isAssigned ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => handleAssignJudgeToggle(j._id)}
                    disabled={actionLoading || hackathons.length === 0}
                    title={hackathons.length === 0 ? 'Create a Hackathon first to assign' : ''}
                    className={`text-xs gap-1 shrink-0 ${
                      isAssigned
                        ? 'bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white shadow-md shadow-emerald-600/25 border-none'
                        : ''
                    }`}
                  >
                    {isAssigned ? <HiCheck /> : null}
                    {isAssigned ? 'Assigned' : 'Assign'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Add Judge Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                <HiUserPlus className="text-brand-600 dark:text-brand-400 text-xl" />
                Add New Judge Account
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <HiXMark className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleAddJudgeSubmit} className="space-y-4">
              <Input
                label="Judge Name"
                placeholder="e.g. Dr. Jane Smith"
                value={newJudgeName}
                onChange={(e) => setNewJudgeName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="e.g. janesmith@example.com"
                value={newJudgeEmail}
                onChange={(e) => setNewJudgeEmail(e.target.value)}
                required
              />
              <Input
                label="Account Password"
                type="password"
                placeholder="Password for this account"
                value={newJudgePassword}
                onChange={(e) => setNewJudgePassword(e.target.value)}
                required
              />

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={submitting}
                >
                  Create Account
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JudgeAssignment;
