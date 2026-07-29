import api from './api';

export const getUsers = (search, role) =>
  api.get('/admin/users', { params: { search, role } }).then((res) => res.data);

export const updateUserRole = (id, role) =>
  api.put(`/admin/users/${id}`, { role }).then((res) => res.data);

export const toggleBlockUser = (id) =>
  api.patch(`/admin/users/${id}/block`).then((res) => res.data);

export const resetUserPassword = (id, newPassword) =>
  api.post(`/admin/users/${id}/reset-password`, { newPassword }).then((res) => res.data);

export const deleteUser = (id) =>
  api.delete(`/admin/users/${id}`).then((res) => res.data);

export const getAllHackathonsAdmin = () =>
  api.get('/admin/hackathons').then((res) => res.data);

export const toggleTakedownHackathon = (id) =>
  api.patch(`/admin/hackathons/${id}/takedown`).then((res) => res.data);

export const getAuditLogs = () =>
  api.get('/admin/audit-logs').then((res) => res.data);

export const getAnalytics = () =>
  api.get('/admin/analytics').then((res) => res.data);
