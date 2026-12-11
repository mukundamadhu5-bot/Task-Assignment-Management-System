import api from './api';

export const getMembers = async () => {
  const { data } = await api.get('/users/members');
  return data;
};

export const getProfile = async () => {
  const { data } = await api.get('/users/profile');
  return data;
};
