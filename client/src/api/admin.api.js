import apiClient from './axios';

export const getAdminDashboardRequest = async () => {
  const { data } = await apiClient.get('/admin/dashboard');
  return data.data;
};

export const getAdminUsersRequest = async (params) => {
  const { data } = await apiClient.get('/admin/users', { params });
  return {
    users: data.data.users,
    pagination: data.meta?.pagination,
  };
};

export const getAdminUserDetailRequest = async (userId) => {
  const { data } = await apiClient.get(`/admin/users/${userId}`);
  return data.data.user;
};

export const createAdminUserRequest = async (payload) => {
  const { data } = await apiClient.post('/admin/users', payload);
  return data.data.user;
};

export const getAdminStoresRequest = async (params) => {
  const { data } = await apiClient.get('/admin/stores', { params });
  return {
    stores: data.data.stores,
    pagination: data.meta?.pagination,
  };
};

export const createAdminStoreRequest = async (payload) => {
  const { data } = await apiClient.post('/admin/stores', payload);
  return data.data.store;
};
