import api from './api';

export const signup = (data) => api.post('/auth/signup', data).then((res) => res.data);
export const login = (data) => api.post('/auth/login', data).then((res) => res.data);
export const googleLogin = (data) => api.post('/auth/google', data).then((res) => res.data);
export const logout = () => api.post('/auth/logout').then((res) => res.data);
export const getMyProfile = () => api.get('/users/me').then((res) => res.data);
