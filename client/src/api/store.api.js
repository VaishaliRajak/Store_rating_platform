import apiClient from './axios';

export const getUserStoresRequest = async (params) => {
  const { data } = await apiClient.get('/stores', { params });
  return {
    stores: data.data.stores,
    pagination: data.meta?.pagination,
  };
};

export const submitStoreRatingRequest = async (storeId, rating) => {
  const { data } = await apiClient.post(`/stores/${storeId}/ratings`, { rating });
  return data.data;
};

export const updateStoreRatingRequest = async (storeId, rating) => {
  const { data } = await apiClient.put(`/stores/${storeId}/ratings`, { rating });
  return data.data;
};
