import { apiClient } from './client';
import type { MasterClass } from '../mockData';

export const classesApi = {
  getAll: async (): Promise<MasterClass[]> => {
    const response = await apiClient.get('/classes');
    return response.data.data;
  },

  getById: async (id: string): Promise<MasterClass> => {
    const response = await apiClient.get(`/classes/${id}`);
    return response.data.data;
  },
};
