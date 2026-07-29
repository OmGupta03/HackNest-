import api from './api';

export const getParticipantDashboardData = () =>
  api.get('/participant/dashboard').then((res) => res.data);

export const getCertificateData = (hackathonId) =>
  api.get(`/participant/certificate/${hackathonId}`).then((res) => res.data);
