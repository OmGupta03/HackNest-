import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HiPlusCircle,
  HiTrophy,
  HiUserGroup,
  HiClock,
  HiScale,
  HiCheckCircle,
  HiXCircle,
  HiArrowDownTray,
  HiEye,
  HiMegaphone,
  HiPlay,
  HiCheck,
  HiSparkles,
  HiFunnel,
  HiMagnifyingGlass,
} from 'react-icons/hi2';
import * as organizerService from '../../../services/organizerService';
import * as hackathonService from '../../../services/hackathonService';
import * as registrationService from '../../../services/registrationService';
import * as teamService from '../../../services/teamService';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import Badge from '../../../components/common/Badge';
import PageHeader from '../../../components/common/PageHeader';
import Input from '../../../components/common/Input';
import WinnerAnnouncementWizard from '../../../components/dashboard/WinnerAnnouncementWizard';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';

const LIFECYCLE_STATES = ['draft', 'upcoming', 'ongoing', 'completed'];

const OrganizerDashboard = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [stats, setStats] = useState(null);
  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState('');
  const [registrations, setRegistrations] = useState([]);
  const [teams, setTeams] = useState([]);
  const [selectedRegistrations, setSelectedRegistrations] = useState([]);

  // Filters
  const [filterState, setFilterState] = useState('all');

  // Modals
  const [winnerWizardHackathon, setWinnerWizardHackathon] = useState(null);
  const [teamModalData, setTeamModalData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, hackathonsRes] = await Promise.all([
        organizerService.getOrganizerStats(),
        hackathonService.getOrganizerHackathons(),
      ]);

      const hackList = hackathonsRes.hackathons || [];
      setHackathons(hackList);

      const baseStats = statsRes?.stats || {};
      setStats({
        totalEvents: Math.max(baseStats.totalEvents || 0, hackList.length),
        ongoingEvents: Math.max(baseStats.ongoingEvents || 0, hackList.filter((h) => h.status === 'ongoing').length),
        upcomingEvents: Math.max(baseStats.upcomingEvents || 0, hackList.filter((h) => h.status === 'upcoming').length),
        completedEvents: Math.max(baseStats.completedEvents || 0, hackList.filter((h) => h.status === 'completed').length),
        totalTeams: baseStats.totalTeams || 0,
        pendingApprovals: baseStats.pendingApprovals || 0,
        totalJudges: baseStats.totalJudges || 0,
      });

      if (hackList.length > 0 && !selectedHackathonId) {
        setSelectedHackathonId(hackList[0]._id);
      }
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch registrations & teams for selected hackathon
  useEffect(() => {
    if (!selectedHackathonId) return;
    const fetchRegistrations = async () => {
      try {
        const [regRes, teamRes] = await Promise.all([
          registrationService.getRegistrationsForHackathon(selectedHackathonId),
          teamService.getTeamsByHackathon(selectedHackathonId),
        ]);
        setRegistrations(regRes.registrations || []);
        setTeams(teamRes.teams || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRegistrations();
  }, [selectedHackathonId]);

  // Actions
  const handleStateToggle = async (hackathonId, newStatus) => {
    setActionLoading(true);
    try {
      await organizerService.updateHackathonStatus(hackathonId, newStatus);
      setHackathons((prev) =>
        prev.map((h) => (h._id === hackathonId ? { ...h, status: newStatus } : h))
      );
      showToast(`Hackathon status updated to ${newStatus}`, 'success');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateRegistrationStatus = async (regId, status) => {
    setActionLoading(true);
    try {
      await registrationService.updateRegistrationStatus(regId, status);
      setRegistrations((prev) =>
        prev.map((r) => (r._id === regId ? { ...r, status } : r))
      );
      showToast(`Registration set to ${status}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkAction = async (targetStatus) => {
    if (selectedRegistrations.length === 0) {
      showToast('Select at least one registration', 'warning');
      return;
    }
    setActionLoading(true);
    try {
      await organizerService.bulkUpdateRegistrations(selectedRegistrations, targetStatus);
      setRegistrations((prev) =>
        prev.map((r) => (selectedRegistrations.includes(r._id) ? { ...r, status: targetStatus } : r))
      );
      setSelectedRegistrations([]);
      showToast(`Bulk updated ${selectedRegistrations.length} registrations to ${targetStatus}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!selectedHackathonId) return;
    const url = organizerService.exportRegistrationsUrl(selectedHackathonId);
    window.open(url, '_blank');
  };



  const handleToggleLeaderboard = async (hackathonId) => {
    const target = hackathons.find((h) => h._id === hackathonId);
    if (!target) return;
    setActionLoading(true);
    try {
      if (target.resultsPublished) {
        showToast('Leaderboard is currently live with published winners', 'info');
      } else {
        await hackathonService.publishResults(hackathonId);
        showToast('Leaderboard results published to participants!', 'success');
        fetchDashboard();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePublishWinnersSubmit = async (winners) => {
    if (!winnerWizardHackathon) return;
    await organizerService.publishWinners(winnerWizardHackathon._id, winners);
    fetchDashboard();
  };

  if (loading) return <Loader label="Loading organizer control center..." />;

  const filteredHackathons = hackathons.filter((h) => {
    if (filterState === 'all') return true;
    return h.status === filterState;
  });

  const selectedHackathon = hackathons.find((h) => h._id === selectedHackathonId) || hackathons[0];



  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* 1. Header with Create Hackathon Button & Quick Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div>
          <PageHeader
            title="Organizer Command Center"
            description="Lifecycle state management, team registration approvals, judge assignments, and winner publishing."
            className="!mb-0"
          />
        </div>
        <Link to="/organizer/hackathons/create">
          <Button size="lg" className="shadow-lg shadow-brand-600/30 gap-2 shrink-0">
            <HiPlusCircle className="text-xl" /> Create New Hackathon
          </Button>
        </Link>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 shrink-0">
            <HiTrophy className="text-2xl" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-1">{stats?.totalEvents || 0}</p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Total Hackathons</p>
          </div>
        </Card>
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 shrink-0">
            <HiSparkles className="text-2xl" />
          </div>
          <div>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight leading-none mb-1">{stats?.ongoingEvents || 0}</p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Ongoing Hackathons</p>
          </div>
        </Card>
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 shrink-0">
            <HiClock className="text-2xl" />
          </div>
          <div>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight leading-none mb-1">{stats?.upcomingEvents || 0}</p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Upcoming Hackathons</p>
          </div>
        </Card>
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 shrink-0">
            <HiCheckCircle className="text-2xl" />
          </div>
          <div>
            <p className="text-2xl font-black text-rose-600 dark:text-rose-400 tracking-tight leading-none mb-1">{stats?.completedEvents || 0}</p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Completed Hackathons</p>
          </div>
        </Card>
      </div>

      {/* 2. "MY HACKATHONS" Lifecycle Management Cards */}
      <Card className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <HiTrophy className="text-brand-600 dark:text-brand-400 text-xl" />
              Event Lifecycle Control & Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Filter by event state and toggle status in real-time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Filter:</span>
            {['all', 'draft', 'upcoming', 'ongoing', 'completed'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterState(st)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize cursor-pointer transition-all ${
                  filterState === st
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredHackathons.map((h) => (
            <Card key={h._id} variant="default" className="flex flex-col justify-between p-6 space-y-4">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="brand">{h.theme}</Badge>
                  <select
                    value={h.status}
                    onChange={(e) => handleStateToggle(h._id, e.target.value)}
                    disabled={actionLoading}
                    title="Change Lifecycle State"
                    className={`text-[10px] font-bold uppercase tracking-wider rounded-full px-2.5 py-0.5 border cursor-pointer focus:outline-none transition-all ${
                      h.status === 'completed'
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40'
                        : h.status === 'ongoing'
                        ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/40'
                        : h.status === 'draft'
                        ? 'bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700/60'
                        : 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/40'
                    }`}
                  >
                    {['draft', 'upcoming', 'ongoing', 'completed'].map((st) => (
                      <option key={st} value={st} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 capitalize">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-snug">{h.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{h.description}</p>
              </div>



              <div className="flex items-center justify-between pt-2">
                <Link
                  to={`/organizer/hackathons/${h._id}/manage`}
                  className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
                >
                  <HiEye /> Full Manage Drawer →
                </Link>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleLeaderboard(h._id)}
                    className="text-xs"
                  >
                    {h.resultsPublished ? 'Leaderboard Live' : 'Publish Leaderboard'}
                  </Button>

                  <Button
                    size="sm"
                    onClick={() => setWinnerWizardHackathon(h)}
                    className="text-xs gap-1"
                  >
                    <HiMegaphone /> Winners
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* 3. Pending Registration Approvals Queue & Team Modal */}
      {hackathons.length > 0 && (
        <Card className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                <HiUserGroup className="text-brand-600 dark:text-brand-400 text-xl" />
                Team Registration Approvals Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Review pending team applications, bulk approve roster, and export CSV.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={selectedHackathonId}
                onChange={(e) => setSelectedHackathonId(e.target.value)}
                className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2"
              >
                {hackathons.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.title}
                  </option>
                ))}
              </select>

              <Button variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5 text-xs">
                <HiArrowDownTray className="text-sm" /> Export CSV
              </Button>
            </div>
          </div>

          {/* Bulk actions bar */}
          {selectedRegistrations.length > 0 && (
            <div className="p-3 bg-brand-50 dark:bg-brand-950/80 border border-brand-200 dark:border-brand-800 rounded-2xl flex items-center justify-between text-xs animate-fade-in">
              <span className="font-bold text-brand-700 dark:text-brand-300">
                {selectedRegistrations.length} team(s) selected
              </span>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => handleBulkAction('approved')} className="text-xs gap-1">
                  <HiCheckCircle /> Approve Selected
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleBulkAction('rejected')} className="text-xs gap-1">
                  <HiXCircle /> Reject Selected
                </Button>
              </div>
            </div>
          )}

          {registrations.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400 text-center py-6 text-sm">
              No team registrations logged for this hackathon yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
              <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">
                      <input
                        type="checkbox"
                        onChange={(e) =>
                          setSelectedRegistrations(
                            e.target.checked ? registrations.map((r) => r._id) : []
                          )
                        }
                        checked={
                          selectedRegistrations.length > 0 &&
                          selectedRegistrations.length === registrations.length
                        }
                      />
                    </th>
                    <th className="px-6 py-3">Team Name</th>
                    <th className="px-6 py-3">Team Leader</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Approval Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {registrations.map((reg) => (
                    <tr key={reg._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedRegistrations.includes(reg._id)}
                          onChange={(e) =>
                            setSelectedRegistrations((prev) =>
                              e.target.checked ? [...prev, reg._id] : prev.filter((id) => id !== reg._id)
                            )
                          }
                        />
                      </td>
                      <td className="px-6 py-3 font-bold text-slate-900 dark:text-white">
                        {reg.team?.name || 'Unnamed Team'}
                      </td>
                      <td className="px-6 py-3 text-xs">
                        {reg.team?.leader?.name || 'N/A'} ({reg.team?.leader?.email})
                      </td>
                      <td className="px-6 py-3">
                        <Badge
                          variant={
                            reg.status === 'approved'
                              ? 'success'
                              : reg.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                          }
                          className="capitalize"
                        >
                          {reg.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-right space-x-2">
                        <button
                          onClick={() => setTeamModalData(reg)}
                          className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                        >
                          Inspect Roster
                        </button>
                        {reg.status !== 'approved' && (
                          <button
                            onClick={() => handleUpdateRegistrationStatus(reg._id, 'approved')}
                            disabled={actionLoading}
                            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {reg.status !== 'rejected' && (
                          <button
                            onClick={() => handleUpdateRegistrationStatus(reg._id, 'rejected')}
                            disabled={actionLoading}
                            className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}



      {/* Winner Announcement Wizard Modal */}
      {winnerWizardHackathon && (
        <WinnerAnnouncementWizard
          hackathon={winnerWizardHackathon}
          submissions={[]}
          onPublish={handlePublishWinnersSubmit}
          onClose={() => setWinnerWizardHackathon(null)}
        />
      )}

      {/* Team Roster Inspector Modal */}
      {teamModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-6 my-8">
            <h3 className="font-extrabold text-xl text-slate-900 dark:text-white leading-snug">
              Registration & Roster Details — {teamModalData.teamName || teamModalData.team?.name || 'Unnamed Team'}
            </h3>
            
            <div className="space-y-4">
              {/* Leader Details */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Team Leader Details:</span>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800/50 text-xs space-y-1.5">
                  <p><span className="text-slate-500 dark:text-slate-400">Full Name:</span> <span className="font-bold text-slate-800 dark:text-slate-100">{teamModalData.leaderName || teamModalData.team?.leader?.name}</span></p>
                  <p><span className="text-slate-500 dark:text-slate-400">Email (Gmail):</span> <span className="font-bold text-slate-800 dark:text-slate-100">{teamModalData.leaderEmail || teamModalData.team?.leader?.email}</span></p>
                  {teamModalData.leaderAge && (
                    <p><span className="text-slate-500 dark:text-slate-400">Age:</span> <span className="font-bold text-slate-800 dark:text-slate-100">{teamModalData.leaderAge} years old</span></p>
                  )}
                </div>
              </div>

              {/* Roster / Extra Members Details */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Team Roster ({teamModalData.memberCount || 1} members):
                </span>
                
                {teamModalData.extraMembers && teamModalData.extraMembers.length > 0 ? (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {teamModalData.extraMembers.map((m, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800/50 text-xs space-y-1">
                        <p className="font-bold text-brand-600 dark:text-brand-400">Member {idx + 2}</p>
                        <p><span className="text-slate-500 dark:text-slate-400">Name:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{m.name}</span></p>
                        <p><span className="text-slate-500 dark:text-slate-400">Email:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{m.email}</span></p>
                        <p><span className="text-slate-500 dark:text-slate-400">Age:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{m.age} years old</span></p>
                      </div>
                    ))}
                  </div>
                ) : teamModalData.team?.members && teamModalData.team.members.length > 0 ? (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {teamModalData.team.members.map((m, idx) => (
                      <div key={m._id || idx} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800/50 text-xs space-y-1">
                        <p className="font-bold text-brand-600 dark:text-brand-400">Member {idx + 2}</p>
                        <p><span className="text-slate-500 dark:text-slate-400">Name:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{m.name}</span></p>
                        <p><span className="text-slate-500 dark:text-slate-400">Email:</span> <span className="font-semibold text-slate-800 dark:text-slate-100">{m.email}</span></p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl text-center">
                    Solo builder entry. No additional team members.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <Button size="sm" onClick={() => setTeamModalData(null)}>
                Close Inspector
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboard;
