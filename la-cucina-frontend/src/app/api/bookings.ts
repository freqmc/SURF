import { apiClient } from './client';
import type { Booking } from '../mockData';

export interface CreateBookingRequest {
  classId: string;
  equipment: 'own' | 'rent';
  tempAllergies?: string;
}

export interface RateBookingRequest {
  chefRating: number;
  classRating: number;
  comment?: string;
}

export const bookingsApi = {
  getAll: async (): Promise<Booking[]> => {
    const response = await apiClient.get('/bookings');
    return response.data.data;
  },

  create: async (data: CreateBookingRequest): Promise<Booking> => {
    const response = await apiClient.post('/bookings', data);
    return response.data.data;
  },

  cancel: async (id: string): Promise<Booking> => {
    const response = await apiClient.post(`/bookings/${id}/cancel`);
    return response.data.data;
  },

  rate: async (id: string, data: RateBookingRequest): Promise<Booking> => {
    const response = await apiClient.post(`/bookings/${id}/rate`, data);
    return response.data.data;
  },
};
