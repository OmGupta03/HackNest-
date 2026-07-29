import api from './api';

export const getLeaderboard = (hackathonId) =>
  api.get(`/leaderboard/${hackathonId}`).then((res) => res.data);
