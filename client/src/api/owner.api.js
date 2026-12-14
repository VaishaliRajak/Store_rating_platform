import apiClient from './axios';

export const getOwnerDashboardRequest = async (params) => {
  const { data } = await apiClient.get('/owner/dashboard', { params });
  return {
    store: data.data.store,
    averageRating: data.data.averageRating,
    totalRatings: data.data.totalRatings,
    raters: data.data.raters,
    pagination: data.meta?.pagination,
  };
};
