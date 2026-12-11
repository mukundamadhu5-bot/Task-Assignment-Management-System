import api from './api';

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data;
};

export const getAllTasks = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/tasks', { params: cleanParams });
  return data;
};

export const getMyTasks = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/tasks/my-tasks', { params: cleanParams });
  return data;
};

export const getTaskById = async (taskId) => {
  const { data } = await api.get(`/tasks/${taskId}`);
  return data;
};

export const updateTask = async (taskId, payload) => {
  const { data } = await api.put(`/tasks/${taskId}`, payload);
  return data;
};

export const updateTaskStatus = async (taskId, status) => {
  const { data } = await api.patch(`/tasks/${taskId}/status`, { status });
  return data;
};

export const deleteTask = async (taskId) => {
  const { data } = await api.delete(`/tasks/${taskId}`);
  return data;
};
