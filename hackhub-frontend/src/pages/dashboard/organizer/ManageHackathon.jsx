import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as hackathonService from '../../../services/hackathonService';
import * as registrationService from '../../../services/registrationService';
import * as teamService from '../../../services/teamService';
import * as submissionService from '../../../services/submissionService';
import * as userService from '../../../services/userService';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import EmptyState from '../../../components/common/EmptyState';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';

const TABS = ['Overview', 'Registrations', 'Teams', 'Judges', 'Submissions'];
const SUBMISSION_STATUSES = ['pending', 'under_review', 'approved', 'rejected'];

const ManageHackathon = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Overview');
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [hackathon, setHackathon] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [teams, setTeams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [allJudges, setAllJudges] = useState([]);

  const [teamSearch, setTeamSearch] = useState('');
  const [subSearch, setSubSearch] = useState('');
  const [subStatusFilter, setSubStatusFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [hackRes, regRes, teamRes, subRes, judgeRes] = await Promise.all([
        hackathonService.getHackathonById(id),
        registrationService.getRegistrationsForHackathon(id),
        teamService.getTeamsByHackathon(id),
        submissionService.getSubmissionsByHackathonOrganizer(id),
        userService.getJudgesList(),
      ]);
      setHackathon(hackRes.hackathon);
      setRegistrations(regRes.registrations);
      setTeams(teamRes.teams);
      setSubmissions(subRes.submissions);
      setAllJudges(judgeRes.judges);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Debounced search for Teams tab
  useEffect(() => {
    if (activeTab !== 'Teams') return;
    const timeout = setTimeout(async () => {
      try {
        const res = await teamService.searchTeams(id, teamSearch);
        setTeams(res.teams);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamSearch, id, activeTab]);

  // Debounced search for Submissions tab
  useEffect(() => {
    if (activeTab !== 'Submissions') return;
    const timeout = setTimeout(async () => {
      try {
        const res = await submissionService.searchSubmissions(id, subSearch, subStatusFilter);
        setSubmissions(res.submissions);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subSearch, subStatusFilter, id, activeTab]);

  // ---- Overview actions ----
  const handleToggleRegistration = async () => {
    setActionLoading(true);
    try {
      const newStatus = hackathon.registrationStatus === 'open' ? 'closed' : 'open';
      const res = await hackathonService.toggleRegistration(id, newStatus);
      setHackathon(res.hackathon);
      showToast(`Registration ${newStatus}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePublishResults = async () => {
    const ok = await confirm({
      title: 'Publish results',
      message: 'Publish final results? The leaderboard will become publicly visible.',
    });
    if (!ok) return;
    setActionLoading(true);
    try {
      const res = await hackathonService.publishResults(id);
      setHackathon(res.hackathon);
      showToast('Results published!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---- Registrations actions ----
  const handleRegistrationStatus = async (regId, status) => {
    setActionLoading(true);
    try {
      await registrationService.updateRegistrationStatus(regId, status);
      setRegistrations((prev) => prev.map((r) => (r._id === regId ? { ...r, status } : r)));
      showToast(`Registration ${status}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---- Judges actions ----
  const currentJudgeIds = hackathon?.assignedJudges?.map((j) => (typeof j === 'string' ? j : j._id)) || [];

  const handleToggleJudge = async (judgeId) => {
    setActionLoading(true);
    try {
      const updatedIds = currentJudgeIds.includes(judgeId)
        ? currentJudgeIds.filter((jid) => jid !== judgeId)
        : [...currentJudgeIds, judgeId];
      const res = await hackathonService.assignJudges(id, updatedIds);
      setHackathon(res.hackathon);
      showToast(currentJudgeIds.includes(judgeId) ? 'Judge removed' : 'Judge assigned');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---- Submissions actions ----
  const handleSubmissionStatus = async (subId, status) => {
    setActionLoading(true);
    try {
      await submissionService.updateSubmissionStatus(subId, status);
      setSubmissions((prev) => prev.map((s) => (s._id === subId ? { ...s, status } : s)));
      showToast(`Submission status set to ${status.replace('_', ' ')}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <p className="text-red-600 dark:text-red-400 text-center py-12">{error}</p>;
  if (!hackathon) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-1">{hackathon.title}</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">Manage hackathon settings, registrations, teams, judges & submissions</p>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === tab
                ? 'border-brand-600 dark:border-brand-400 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'Overview' && (
        <div className="space-y-6">
          <Card>
            <h2 className="font-semibold text-xl text-slate-900 dark:text-white mb-4">Hackathon Status & Settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-6">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Registration</p>
                <span className="font-semibold text-slate-900 dark:text-white capitalize">{hackathon.registrationStatus}</span>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Results Published</p>
                <span className="font-semibold text-slate-900 dark:text-white">{hackathon.resultsPublished ? 'Yes' : 'No'}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button onClick={handleToggleRegistration} loading={actionLoading}>
                {hackathon.registrationStatus === 'open' ? 'Close Registration' : 'Open Registration'}
              </Button>
              {!hackathon.resultsPublished && (
                <Button variant="inverse" onClick={handlePublishResults} loading={actionLoading}>
                  Publish Results
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Registrations */}
      {activeTab === 'Registrations' && (
        registrations.length === 0 ? <EmptyState message="No registrations yet." /> : (
          <div className="space-y-4">
            {registrations.map((r) => (
              <Card key={r._id} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white text-base">{r.team?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Leader: <span className="text-slate-800 dark:text-slate-200 font-medium">{r.team?.leader?.name}</span> · {r.team?.members?.length} member(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize ${
                      r.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50'
                        : r.status === 'rejected' ? 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50'
                        : 'bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50'
                    }`}
                  >
                    {r.status}
                  </span>
                  {r.status !== 'approved' && (
                    <button
                      onClick={() => handleRegistrationStatus(r._id, 'approved')}
                      className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {r.status !== 'rejected' && (
                    <button
                      onClick={() => handleRegistrationStatus(r._id, 'rejected')}
                      className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {/* Teams (view-only + search) */}
      {activeTab === 'Teams' && (
        <div>
          <input
            placeholder="Search teams by name..."
            value={teamSearch}
            onChange={(e) => setTeamSearch(e.target.value)}
            className="w-full max-w-sm px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 mb-6 text-sm"
          />
          {teams.length === 0 ? <EmptyState message="No teams match your search." /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {teams.map((t) => (
                <Card key={t._id}>
                  <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-3">{t.name}</h3>
                  <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1.5">
                    {t.members.map((m) => (
                      <li key={m._id} className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-900/60 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                        <span>{m.name}</span>
                        {m._id === t.leader._id && <span className="text-xs text-brand-600 dark:text-brand-400 font-semibold">(Leader)</span>}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Judges */}
      {activeTab === 'Judges' && (
        allJudges.length === 0 ? <EmptyState message="No judges registered on the platform yet." /> : (
          <div className="space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Assign or remove judges for this hackathon.</p>
            {allJudges.map((j) => {
              const isAssigned = currentJudgeIds.includes(j._id);
              return (
                <Card key={j._id} className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">{j.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{j.email}</p>
                  </div>
                  <Button
                    variant={isAssigned ? 'danger' : 'primary'}
                    onClick={() => handleToggleJudge(j._id)}
                    loading={actionLoading}
                    className="text-xs px-4 py-1.5"
                  >
                    {isAssigned ? 'Remove' : 'Assign'}
                  </Button>
                </Card>
              );
            })}
          </div>
        )
      )}

      {/* Submissions (search + status filter) */}
      {activeTab === 'Submissions' && (
        <div>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              placeholder="Search by project name..."
              value={subSearch}
              onChange={(e) => setSubSearch(e.target.value)}
              className="flex-1 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
            />
            <select
              value={subStatusFilter}
              onChange={(e) => setSubStatusFilter(e.target.value)}
              className="w-full sm:w-48 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium capitalize"
            >
              <option value="">All statuses</option>
              {SUBMISSION_STATUSES.map((st) => (
                <option key={st} value={st}>{st.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          {submissions.length === 0 ? <EmptyState message="No submissions match your search." /> : (
            <div className="space-y-4">
              {submissions.map((s) => (
                <Card key={s._id}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white text-base">{s.projectName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Team: <span className="text-slate-800 dark:text-slate-200 font-medium">{s.team?.name}</span></p>
                    </div>
                    <select
                      value={s.status}
                      onChange={(e) => handleSubmissionStatus(s._id, e.target.value)}
                      className="text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium capitalize"
                    >
                      {SUBMISSION_STATUSES.map((st) => (
                        <option key={st} value={st}>{st.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <a href={s.githubRepo} target="_blank" rel="noreferrer" className="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 text-xs font-medium">
                    GitHub Repo →
                  </a>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ManageHackathon;
