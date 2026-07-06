import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { Booking, UserProfile } from "./mockData";
import { authApi } from "./api/auth";
import { bookingsApi } from "./api/bookings";
import { usersApi } from "./api/users";

interface AppState {
  isAuthenticated: boolean;
  isLoading: boolean;
  profile: UserProfile | null;
  bookings: Booking[];
  login: (phone: string, password: string) => Promise<void>;
  register: (name: string, phone: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (p: Partial<UserProfile>) => Promise<void>;
  refreshBookings: () => Promise<void>;
  addBooking: (classId: string, equipment: 'own' | 'rent', tempAllergies?: string) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;
  rateBooking: (id: string, chefRating: number, classRating: number, comment?: string) => Promise<void>;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // ✅ Добавлено состояние загрузки
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      setIsAuthenticated(true);
      loadUserData();
    } else {
      setIsLoading(false); // ✅ Если нет токена — сразу завершаем загрузку
    }
  }, []);

  // ✅ ИСПРАВЛЕНО: Раздельная загрузка с обработкой ошибок для каждого запроса
  const loadUserData = async () => {
    setIsLoading(true);
    try {
      // Загружаем профиль
      try {
        const profileData = await usersApi.getProfile();
        setProfile(profileData);
      } catch (error) {
        console.error('Failed to load profile:', error);
        // Не сбрасываем isAuthenticated — токен валиден, просто профиль не загрузился
      }

      // Загружаем бронирования (независимо от профиля)
      try {
        const bookingsData = await bookingsApi.getAll();
        setBookings(bookingsData);
      } catch (error) {
        console.error('Failed to load bookings:', error);
        setBookings([]); // Пустой массив вместо ошибки
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (phone: string, password: string) => {
    const response = await authApi.login({ phone, password });
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    setIsAuthenticated(true);
    await loadUserData();
  };

  const register = async (name: string, phone: string, email: string, password: string) => {
    const response = await authApi.register({ name, phone, email, password });
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    setIsAuthenticated(true);
    await loadUserData();
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setIsAuthenticated(false);
    setProfile(null);
    setBookings([]);
  };

  const updateProfile = async (p: Partial<UserProfile>) => {
    const updated = await usersApi.updateProfile(p);
    setProfile(updated);
  };

  const refreshBookings = async () => {
    try {
      const data = await bookingsApi.getAll();
      setBookings(data);
    } catch (error) {
      console.error('Failed to refresh bookings:', error);
    }
  };

  const addBooking = async (classId: string, equipment: 'own' | 'rent', tempAllergies?: string) => {
    const booking = await bookingsApi.create({ classId, equipment, tempAllergies });
    setBookings(prev => [booking, ...prev]);
  };

  const cancelBooking = async (id: string) => {
    const updated = await bookingsApi.cancel(id);
    setBookings(prev => prev.map(b => b.id === id ? updated : b));
  };

  const rateBooking = async (id: string, chefRating: number, classRating: number, comment?: string) => {
    const updated = await bookingsApi.rate(id, { chefRating, classRating, comment });
    setBookings(prev => prev.map(b => b.id === id ? updated : b));
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated,
      isLoading,
      profile,
      bookings,
      login,
      register,
      logout,
      updateProfile,
      refreshBookings,
      addBooking,
      cancelBooking,
      rateBooking,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
