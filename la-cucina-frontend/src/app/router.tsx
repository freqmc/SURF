import { createBrowserRouter, Outlet } from "react-router";
import { AppProvider } from "./AppContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Импорты экранов
import AuthScreen from "./screens/AuthScreen";
import MainScreen from "./screens/MainScreen";
import ProfileScreen from "./screens/ProfileScreen";
import BookingScreen from "./screens/BookingScreen";
import BookingsScreen from "./screens/BookingsScreen";
import ClassDetailScreen from "./screens/ClassDetailScreen";

// Корневой layout, оборачивающий всё приложение в AppProvider
function AppLayout() {
  return (
    <AppProvider>
      <Outlet />
    </AppProvider>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: "/auth",
        element: <AuthScreen />,
      },
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <MainScreen />
          </ProtectedRoute>
        ),
      },
      {
        path: "/profile",
        element: (
          <ProtectedRoute>
            <ProfileScreen />
          </ProtectedRoute>
        ),
      },
      {
        path: "/bookings",
        element: (
          <ProtectedRoute>
            <BookingsScreen />
          </ProtectedRoute>
        ),
      },
      {
        path: "/class/:id",
        element: (
          <ProtectedRoute>
            <ClassDetailScreen />
          </ProtectedRoute>
        ),
      },
      {
        path: "/class/:id/book",
        element: (
          <ProtectedRoute>
            <BookingScreen />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
