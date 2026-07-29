import api from './api';

export const createSubmission = (formData) =>
  api.post('/submissions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((res) => res.data);

export const updateSubmission = (id, formData) =>
  api.put(`/submissions/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((res) => res.data);

export const getSubmissionById = (id) => api.get(`/submissions/${id}`).then((res) => res.data);

export const getSubmissionsByHackathon = (hackathonId) =>
  api.get(`/submissions/hackathon/${hackathonId}`).then((res) => res.data);

export const getMySubmission = (hackathonId) =>
  api.get(`/submissions/my/${hackathonId}`).then((res) => res.data);

export const getSubmissionsByHackathonOrganizer = (hackathonId) =>
  api.get(`/submissions/hackathon/${hackathonId}`).then((res) => res.data);

export const updateSubmissionStatus = (id, status) =>
  api.patch(`/submissions/${id}/status`, { status }).then((res) => res.data);

export const searchSubmissions = (hackathonId, search, status) =>
  api.get('/submissions', { params: { hackathonId, search, status } }).then((res) => res.data);
