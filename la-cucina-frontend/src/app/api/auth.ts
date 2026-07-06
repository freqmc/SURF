import { apiClient } from './client';

export interface LoginRequest { phone: string; password: string; }
export interface RegisterRequest { name: string; phone: string; email: string; password: string; }
export interface AuthResponse { accessToken: string; refreshToken: string; userId: string; }

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return response.data.data;
  },
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', data);
    return response.data.data;
  },
};
