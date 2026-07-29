import api from './api';

export const getHackathons = (params) => api.get('/hackathons', { params }).then((res) => res.data);
export const getOrganizerHackathons = () => api.get('/hackathons/organizer/my').then((res) => res.data);
export const getHackathonById = (id) => api.get(`/hackathons/${id}`).then((res) => res.data);
export const createHackathon = (formData) =>
  api.post('/hackathons', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((res) => res.data);
export const updateHackathon = (id, formData) =>
  api.put(`/hackathons/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((res) => res.data);
export const deleteHackathon = (id) => api.delete(`/hackathons/${id}`).then((res) => res.data);
export const toggleRegistration = (id, registrationStatus) =>
  api.patch(`/hackathons/${id}/registration`, { registrationStatus }).then((res) => res.data);
export const assignJudges = (id, judgeIds) =>
  api.patch(`/hackathons/${id}/assign-judges`, { judgeIds }).then((res) => res.data);
export const publishResults = (id) => api.patch(`/hackathons/${id}/publish-results`).then((res) => res.data);
