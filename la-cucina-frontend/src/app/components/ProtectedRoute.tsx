// src/app/components/ProtectedRoute.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useApp } from "../AppContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/auth", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Пока идёт проверка токена — показываем лоадер
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Если пользователь не авторизован — ничего не рендерим
  // (useEffect уже сделает редирект на /auth)
  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
