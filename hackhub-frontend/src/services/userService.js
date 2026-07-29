import api from './api';

export const getMyProfile = () => api.get('/users/me').then((res) => res.data);
export const updateMyProfile = (data) => api.put('/users/me', data).then((res) => res.data);
export const getJudgesList = () => api.get('/users/judges').then((res) => res.data);
export const createJudge = (data) => api.post('/users/judges', data).then((res) => res.data);
