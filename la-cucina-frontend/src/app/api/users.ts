import { apiClient } from './client';
import type { UserProfile } from '../mockData';

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  email?: string;
  allergies?: string;
}

export const usersApi = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/users/me');
    return response.data.data;
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<UserProfile> => {
    const response = await apiClient.patch('/users/me', data);
    return response.data.data;
  },
};
