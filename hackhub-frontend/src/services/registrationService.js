import api from './api';

export const registerTeam = (data) =>
  api.post('/registrations', data).then((res) => res.data);
export const cancelRegistration = (registrationId) =>
  api.patch(`/registrations/${registrationId}/cancel`).then((res) => res.data);
export const getRegistrationsForHackathon = (hackathonId) =>
  api.get(`/registrations/hackathon/${hackathonId}`).then((res) => res.data);
export const updateRegistrationStatus = (id, status) =>
  api.patch(`/registrations/${id}/status`, { status }).then((res) => res.data);
export const getMyRegistration = (hackathonId) =>
  api.get(`/registrations/my/${hackathonId}`).then((res) => res.data);
