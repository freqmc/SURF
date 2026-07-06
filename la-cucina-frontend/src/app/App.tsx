// src/app/App.tsx
import { RouterProvider } from "react-router";
import { AppProvider } from "./AppContext";
import { router } from "./router";

// Layout-обёртка для всех маршрутов
function AppLayout() {
  return (
    <AppProvider>
      <Outlet />
    </AppProvider>
  );
}

export default function App() {
  return <RouterProvider router={router} />;
}
