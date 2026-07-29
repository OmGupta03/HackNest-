import api from './api';

export const getOrganizerStats = () =>
  api.get('/organizer/stats').then((res) => res.data);

export const updateHackathonStatus = (id, status) =>
  api.patch(`/organizer/hackathons/${id}/status`, { status }).then((res) => res.data);

export const bulkUpdateRegistrations = (registrationIds, status) =>
  api.post('/organizer/registrations/bulk-status', { registrationIds, status }).then((res) => res.data);

export const exportRegistrationsUrl = (hackathonId) =>
  `${api.defaults.baseURL}/organizer/registrations/export/${hackathonId}`;

export const publishWinners = (hackathonId, winners) =>
  api.post(`/organizer/hackathons/${hackathonId}/winners`, { winners }).then((res) => res.data);
