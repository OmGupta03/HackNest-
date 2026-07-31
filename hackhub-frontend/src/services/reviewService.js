import api from './api';

export const getAssignedSubmissions = () => api.get('/reviews/assigned').then((res) => res.data);

export const submitReview = (data) => api.post('/reviews', data).then((res) => res.data);

export const saveDraftReview = (data) => api.post('/reviews', { ...data, isDraft: true }).then((res) => res.data);

export const publishJudgeWinners = (hackathonId, winners) =>
  api.post(`/reviews/hackathon/${hackathonId}/winners`, { winners }).then((res) => res.data);
