import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { HiUserGroup, HiArrowRight, HiTrash, HiXMark, HiPencilSquare, HiSparkles } from 'react-icons/hi2';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import * as teamService from '../../services/teamService';
import * as registrationService from '../../services/registrationService';
import * as hackathonService from '../../services/hackathonService';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import { emailRule } from '../../utils/validators';

const TeamPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState(searchParams.get('hackathonId') || '');

  const [team, setTeam] = useState(null);
  const [pendingInvite, setPendingInvite] = useState(null);
  const [hackathon, setHackathon] = useState(null);
  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Registration Form States
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regLeaderName, setRegLeaderName] = useState('');
  const [regLeaderEmail, setRegLeaderEmail] = useState('');
  const [regLeaderAge, setRegLeaderAge] = useState('');
  const [regTeamName, setRegTeamName] = useState('');
  const [regMemberCount, setRegMemberCount] = useState(1);
  const [regExtraMembers, setRegExtraMembers] = useState([]);

  const { register, handleSubmit, reset } = useForm();
  const inviteForm = useForm();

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

  const fetchTeamStatus = async (hId) => {
    if (!hId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setActionError('');
    try {
      const [teamRes, hackathonRes, regRes] = await Promise.all([
        teamService.getMyTeamForHackathon(hId),
        hackathonService.getHackathonById(hId),
        registrationService.getMyRegistration(hId),
      ]);
      setTeam(teamRes.team);
      setPendingInvite(teamRes.pendingInvite);
      setHackathon(hackathonRes.hackathon);
      setRegistration(regRes.registration || null);
      if (teamRes.team) {
        setRegTeamName(teamRes.team.name);
      }
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedHackathonId) {
      fetchTeamStatus(selectedHackathonId).then(() => {
        const autoReg = searchParams.get('register') === 'true';
        if (autoReg) {
          setShowRegisterModal(true);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHackathonId]);

  const handleHackathonChange = (newId) => {
    setSelectedHackathonId(newId);
    setSearchParams({ hackathonId: newId });
  };

  const handleAcceptInvite = async () => {
    setActionLoading(true);
    try {
      await teamService.acceptInvite(pendingInvite._id);
      await fetchTeamStatus(selectedHackathonId);
      showToast('Invite accepted!');
    } catch (err) {
      setActionError(err.message);
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleInvite = async (data) => {
    setActionLoading(true);
    setActionError('');
    try {
      await teamService.inviteMember(team._id, data.email);
      inviteForm.reset();
      await fetchTeamStatus(selectedHackathonId);
      showToast(`Invite sent to ${data.email}`);
    } catch (err) {
      setActionError(err.message);
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    const ok = await confirm({ title: 'Remove member', message: 'Remove this member from the team?', danger: true });
    if (!ok) return;
    setActionLoading(true);
    try {
      await teamService.removeMember(team._id, memberId);
      await fetchTeamStatus(selectedHackathonId);
      showToast('Member removed');
    } catch (err) {
      setActionError(err.message);
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    const ok = await confirm({ title: 'Leave team', message: 'Are you sure you want to leave this team?', danger: true });
    if (!ok) return;
    setActionLoading(true);
    try {
      await teamService.leaveTeam(team._id);
      await fetchTeamStatus(selectedHackathonId);
      showToast('You have left the team');
    } catch (err) {
      setActionError(err.message);
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTransferLeadership = async (newLeaderId) => {
    const ok = await confirm({ title: 'Transfer leadership', message: 'Transfer leadership to this member?' });
    if (!ok) return;
    setActionLoading(true);
    try {
      await teamService.transferLeadership(team._id, newLeaderId);
      await fetchTeamStatus(selectedHackathonId);
      showToast('Leadership transferred');
    } catch (err) {
      setActionError(err.message);
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTeam = async () => {
    const ok = await confirm({ title: 'Delete team', message: 'Delete this team permanently? This cannot be undone.', danger: true });
    if (!ok) return;
    setActionLoading(true);
    try {
      await teamService.deleteTeam(team._id);
      await fetchTeamStatus(selectedHackathonId);
      showToast('Team deleted');
    } catch (err) {
      setActionError(err.message);
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenRegisterModal = () => {
    if (registration) {
      setRegTeamName(registration.teamName || team?.name || '');
      setRegLeaderName(registration.leaderName || user?.name || '');
      setRegLeaderEmail(registration.leaderEmail || user?.email || '');
      setRegLeaderAge(registration.leaderAge ? String(registration.leaderAge) : '24');
      setRegMemberCount(registration.memberCount || 1);
      setRegExtraMembers(registration.extraMembers || []);
    } else {
      setRegTeamName(team ? team.name : `${user?.name || 'Builder'}'s Team`);
      setRegLeaderName(user?.name || '');
      setRegLeaderEmail(user?.email || '');
      setRegLeaderAge('24');

      const leaderId = user?.id || user?._id;
      const nonLeaderMembers = (team?.members || []).filter(
        (m) => (m._id || m) !== leaderId && m.email !== user?.email
      );

      const initialCount = Math.max(nonLeaderMembers.length + 1, 1);
      setRegMemberCount(initialCount);

      const extra = [];
      for (let i = 0; i < initialCount - 1; i++) {
        const memberUser = nonLeaderMembers[i];
        extra.push({
          name: memberUser?.name || '',
          email: memberUser?.email || '',
          age: '24',
        });
      }
      setRegExtraMembers(extra);
    }
    setShowRegisterModal(true);
  };

  const handleMemberCountChange = (count) => {
    setRegMemberCount(count);
    const leaderId = user?.id || user?._id;
    const nonLeaderMembers = (team?.members || []).filter(
      (m) => (m._id || m) !== leaderId && m.email !== user?.email
    );

    setRegExtraMembers((prev) => {
      const needed = count - 1;
      const updated = [...prev];
      if (updated.length > needed) {
        return updated.slice(0, needed);
      }
      while (updated.length < needed) {
        const index = updated.length;
        const memberUser = nonLeaderMembers[index];
        updated.push({
          name: memberUser?.name || '',
          email: memberUser?.email || '',
          age: '24',
        });
      }
      return updated;
    });
  };

  const handleExtraMemberChange = (index, field, value) => {
    setRegExtraMembers((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return updated;
    });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regTeamName.trim()) {
      showToast('Please enter team name', 'warning');
      return;
    }

    setActionLoading(true);
    setActionError('');
    try {
      let targetTeamId = team?._id;

      if (!targetTeamId) {
        // Automatically create team first using entered Team Name
        const newTeamRes = await teamService.createTeam({
          name: regTeamName.trim(),
          hackathonId: selectedHackathonId,
        });
        targetTeamId = newTeamRes.team._id;
      }

      await registrationService.registerTeam({
        hackathonId: selectedHackathonId,
        teamId: targetTeamId,
        leaderName: regLeaderName.trim() || user?.name || 'Builder',
        leaderAge: parseInt(regLeaderAge || '24'),
        leaderEmail: regLeaderEmail.trim() || user?.email || 'builder@hacknest.com',
        teamName: regTeamName.trim(),
        memberCount: regMemberCount,
        extraMembers: regExtraMembers.map((m) => ({
          name: m.name.trim() || 'Teammate',
          email: m.email.trim() || 'member@hacknest.com',
          age: parseInt(m.age || '24'),
        })),
      });

      setShowRegisterModal(false);
      showToast('Team registered for hackathon successfully!', 'success');
      await fetchTeamStatus(selectedHackathonId);
    } catch (err) {
      setActionError(err.message);
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && hackathons.length === 0) return <Loader label="Fetching team status..." />;

  const isLeader = team && user && (team.leader._id === user._id || team.leader === user.id || team.leader._id === user.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-in">
      <PageHeader
        title="Team Workspace"
        description="Manage your team workspace, inspect registration profiles, send teammate invites, and register for hackathons."
      />

      {/* Target Hackathon Selector */}
      {hackathons.length > 0 && (
        <Card className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 border border-brand-200/60 dark:border-brand-800/60 flex items-center justify-center text-lg shrink-0">
              <HiSparkles />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Selected Hackathon Event
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {hackathon?.title || 'Hackathon Workspace'}
              </p>
            </div>
          </div>

          <select
            value={selectedHackathonId}
            onChange={(e) => handleHackathonChange(e.target.value)}
            className="w-full sm:w-80 text-xs font-semibold bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {hackathons.map((h) => (
              <option key={h._id} value={h._id}>
                {h.title} ({h.mode})
              </option>
            ))}
          </select>
        </Card>
      )}

      {actionError && (
        <div className="p-4 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800/80 rounded-2xl flex items-center gap-2">
          <span>⚠️</span>
          <span>{actionError}</span>
        </div>
      )}

      {loading ? (
        <Loader label="Loading team details..." />
      ) : (
        <>
          {/* Case 1: Has a pending invite */}
          {pendingInvite && !team && (
            <Card className="p-6 sm:p-8 border-brand-200 dark:border-brand-800/40">
              <h2 className="font-bold text-xl text-slate-900 dark:text-white mb-2">Team Invitation Pending</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                You've been invited to join team <span className="font-bold text-brand-600 dark:text-brand-400">{pendingInvite.name}</span> for {hackathon?.title || 'this event'}.
              </p>
              <Button onClick={handleAcceptInvite} loading={actionLoading} size="md">
                Accept Invitation & Join Team
              </Button>
            </Card>
          )}

          {/* Case 2: No team & no invite */}
          {!team && !pendingInvite && (
            <Card className="p-8 sm:p-12 text-center space-y-6 border-dashed border-2 border-slate-200 dark:border-slate-800">
              <div className="max-w-md mx-auto space-y-2">
                <Badge variant="brand">{hackathon?.title || 'Hackathon Event'}</Badge>
                <h2 className="font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight">
                  No Active Team Registered
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Complete your team workspace details to enter {hackathon?.title || 'this event'} and submit project repositories.
                </p>
              </div>
              <Button onClick={handleOpenRegisterModal} size="lg" className="shadow-lg shadow-brand-600/30 gap-2">
                Create & Register Team <HiArrowRight className="text-lg" />
              </Button>
            </Card>
          )}

          {/* Case 3: Has a team */}
          {team && (
            <div className="space-y-6">
              <Card className="p-6 sm:p-8 border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
                {/* Header Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center flex-wrap gap-3">
                    <h2 className="font-black text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">{team.name}</h2>
                    {registration ? (
                      <Badge variant={registration.status === 'approved' ? 'success' : registration.status === 'rejected' ? 'danger' : 'warning'}>
                        Registration: {registration.status}
                      </Badge>
                    ) : (
                      <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                        ⚠️ Not registered for event
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center flex-wrap gap-3">
                    {isLeader && (
                      <Button
                        onClick={handleOpenRegisterModal}
                        variant="outline"
                        size="md"
                        className="gap-2 text-xs font-bold cursor-pointer"
                      >
                        <HiPencilSquare className="text-base text-brand-500" />
                        {registration ? 'Edit Registration' : 'Complete Registration'}
                      </Button>
                    )}
                    {!isLeader && (
                      <Button variant="outline" size="md" onClick={handleLeave} loading={actionLoading}>
                        Leave Team
                      </Button>
                    )}
                    {isLeader && (
                      <Button variant="danger" size="md" onClick={handleDeleteTeam} loading={actionLoading} className="gap-1.5 text-xs font-bold">
                        <HiTrash className="text-base" /> Delete Team
                      </Button>
                    )}
                  </div>
                </div>

                {/* Registration Details Card */}
                {registration && (
                  <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Registered Leader & Contact Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
                        <span className="text-[11px] font-semibold text-slate-400 block">Leader Name</span>
                        <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{registration.leaderName || user?.name}</p>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800 overflow-hidden">
                        <span className="text-[11px] font-semibold text-slate-400 block">Leader Email</span>
                        <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5 truncate">{registration.leaderEmail || user?.email}</p>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
                        <span className="text-[11px] font-semibold text-slate-400 block">Leader Age</span>
                        <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{registration.leaderAge || 'N/A'} yrs</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Team Members List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Team Members ({team.members?.length || 1})
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Max Size: {hackathon?.maxTeamSize || 4} Members</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {(team.members || []).map((m) => (
                      <div key={m._id} className="flex items-center justify-between text-sm bg-slate-50 dark:bg-slate-800/50 px-4 py-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-brand-100 dark:bg-brand-900/60 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-sm shrink-0">
                            {m.name?.[0]?.toUpperCase() || 'M'}
                          </div>
                          <div>
                            <p className="text-slate-900 dark:text-white font-bold text-sm flex items-center gap-2">
                              {m.name}
                              {m._id === team.leader?._id && (
                                <span className="text-[10px] bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800 px-2 py-0.5 rounded-md font-bold">
                                  Leader
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{m.email}</p>
                          </div>
                        </div>

                        {isLeader && m._id !== team.leader?._id && (
                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              onClick={() => handleTransferLeadership(m._id)}
                              className="text-xs text-brand-600 dark:text-brand-400 hover:underline cursor-pointer font-bold"
                            >
                              Make Leader
                            </button>
                            <button
                              onClick={() => handleRemoveMember(m._id)}
                              className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer font-bold"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pending Invitations */}
                {team.pendingInvites?.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Invitations</h3>
                    <div className="space-y-2">
                      {team.pendingInvites.map((inv) => (
                        <div key={inv.email} className="flex items-center justify-between text-xs bg-amber-50/60 dark:bg-amber-950/40 px-4 py-3 rounded-xl border border-amber-200/60 dark:border-amber-900/50">
                          <span className="text-slate-800 dark:text-slate-200 font-semibold">{inv.email}</span>
                          <span className="text-amber-600 dark:text-amber-400 font-bold">Awaiting Acceptance</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              {/* Invite Form */}
              {isLeader && (
                <Card className="p-6 sm:p-8 space-y-4">
                  <div>
                    <h2 className="font-bold text-lg text-slate-900 dark:text-white">Invite Teammates</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Send an email invitation to add registered members to {team.name}.
                    </p>
                  </div>
                  <form onSubmit={inviteForm.handleSubmit(handleInvite)} className="flex flex-col sm:flex-row gap-3 items-start">
                    <div className="w-full flex-1">
                      <Input
                        placeholder="Registered user's email (e.g. teammate@example.com)"
                        {...inviteForm.register('email', emailRule)}
                        error={inviteForm.formState.errors.email?.message}
                        className="!mb-0"
                      />
                    </div>
                    <Button type="submit" loading={actionLoading} className="w-full sm:w-auto shrink-0">
                      Send Invitation
                    </Button>
                  </form>
                </Card>
              )}
            </div>
          )}
        </>
      )}

      {/* 4. Registration Details Form Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
            {/* Header */}
            <div className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800/80 flex items-start justify-between shrink-0">
              <div>
                <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
                  Hackathon Registration Form
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Please provide your team's profile and member list details to compete.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 cursor-pointer"
              >
                <HiXMark className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {/* Team Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Team Name
                  </label>
                  <Input
                    type="text"
                    required
                    value={regTeamName}
                    onChange={(e) => setRegTeamName(e.target.value)}
                    placeholder="Enter Team Name"
                    className="!mb-0"
                  />
                </div>

                {/* Leader Section */}
                <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Team Leader Details:</span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                      <Input
                        type="text"
                        required
                        placeholder="Enter leader's full name"
                        value={regLeaderName}
                        onChange={(e) => setRegLeaderName(e.target.value)}
                        className="!mb-0"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Email</label>
                      <Input
                        type="email"
                        required
                        placeholder="Gmail / Email Address"
                        value={regLeaderEmail}
                        onChange={(e) => setRegLeaderEmail(e.target.value)}
                        className="!mb-0"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Age</label>
                    <Input
                      type="number"
                      required
                      min="1"
                      max="150"
                      placeholder="Enter leader's age"
                      value={regLeaderAge}
                      onChange={(e) => setRegLeaderAge(e.target.value)}
                      className="!mb-0"
                    />
                  </div>
                </div>

                {/* Team Members Count Dropdown */}
                <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Total Team Members
                  </label>
                  <select
                    value={regMemberCount}
                    onChange={(e) => handleMemberCountChange(parseInt(e.target.value))}
                    className="w-full text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 px-3.5 py-2.5 focus:outline-none"
                  >
                    {Array.from({ length: hackathon?.maxTeamSize || 4 }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Member (Solo)' : 'Members'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Additional Team Members Details */}
                {regMemberCount > 1 && (
                  <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 space-y-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Additional Team Member Details:
                    </span>
                    {regExtraMembers.map((m, index) => (
                      <div key={index} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/50 space-y-3">
                        <p className="text-xs font-bold text-brand-600 dark:text-brand-400">Member {index + 2}</p>
                        
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                          <Input
                            type="text"
                            required
                            placeholder={`Member ${index + 2} Name`}
                            value={m.name}
                            onChange={(e) => handleExtraMemberChange(index, 'name', e.target.value)}
                            className="!mb-0"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Email</label>
                            <Input
                              type="email"
                              required
                              placeholder="Gmail / Email Address"
                              value={m.email}
                              onChange={(e) => handleExtraMemberChange(index, 'email', e.target.value)}
                              className="!mb-0"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Age</label>
                            <Input
                              type="number"
                              required
                              min="1"
                              max="150"
                              placeholder="Age"
                              value={m.age}
                              onChange={(e) => handleExtraMemberChange(index, 'age', e.target.value)}
                              className="!mb-0"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons Footer */}
              <div className="p-4 px-6 border-t border-slate-100 dark:border-slate-800/80 flex justify-end gap-3 shrink-0 bg-slate-50/50 dark:bg-slate-900/90">
                <Button variant="outline" type="button" onClick={() => setShowRegisterModal(false)} disabled={actionLoading}>
                  Cancel
                </Button>
                <Button type="submit" loading={actionLoading}>
                  Submit Application
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamPage;
