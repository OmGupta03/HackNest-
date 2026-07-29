import api from './api';

export const createTeam = (data) => api.post('/teams', data).then((res) => res.data);
export const getMyTeamForHackathon = (hackathonId) =>
  api.get(`/teams/my/${hackathonId}`).then((res) => res.data);
export const inviteMember = (teamId, email) =>
  api.post(`/teams/${teamId}/invite`, { email }).then((res) => res.data);
export const acceptInvite = (teamId) =>
  api.post(`/teams/${teamId}/accept-invite`).then((res) => res.data);
export const removeMember = (teamId, memberId) =>
  api.delete(`/teams/${teamId}/members/${memberId}`).then((res) => res.data);
export const leaveTeam = (teamId) => api.patch(`/teams/${teamId}/leave`).then((res) => res.data);
export const transferLeadership = (teamId, newLeaderId) =>
  api.patch(`/teams/${teamId}/transfer-leadership`, { newLeaderId }).then((res) => res.data);
export const deleteTeam = (teamId) => api.delete(`/teams/${teamId}`).then((res) => res.data);
export const getTeamsByHackathon = (hackathonId) =>
  api.get(`/teams/hackathon/${hackathonId}`).then((res) => res.data);
export const searchTeams = (hackathonId, search) =>
  api.get('/teams', { params: { hackathonId, search } }).then((res) => res.data);
