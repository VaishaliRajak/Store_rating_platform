import apiClient from './axios';

export const signupRequest = async (payload) => {
  const { data } = await apiClient.post('/auth/signup', payload);
  return data.data;
};

export const loginRequest = async (payload) => {
  const { data } = await apiClient.post('/auth/login', payload);
  return data.data;
};

export const getMeRequest = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data.data.user;
};

export const updatePasswordRequest = async (payload) => {
  const { data } = await apiClient.put('/auth/password', payload);
  return data;
};
