import { useApp } from "../AppContext";
import { useNavigate } from "react-router";
import { Settings, LogOut, Star, Award } from "lucide-react";

export default function ProfileScreen() {
  const { profile, logout, isLoading } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  // ✅ ПРОВЕРКА: Если данные ещё загружаются — показываем skeleton
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full px-6">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm text-muted-foreground">Загрузка профиля...</p>
      </div>
    );
  }

  // ✅ ПРОВЕРКА: Если профиль не загрузился — показываем ошибку
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-3">
          <Star size={24} className="text-destructive" />
        </div>
        <p className="font-semibold text-foreground/70 text-sm mb-2">Не удалось загрузить профиль</p>
        <p className="text-xs text-muted-foreground mb-4">Проверьте подключение к серверу</p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-3 rounded-2xl bg-primary text-white text-sm font-semibold"
          style={{ boxShadow: "0 4px 12px rgba(201,91,30,0.3)" }}
        >
          Повторить
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Профиль</h1>
          <button
            onClick={() => navigate("/settings")}
            className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center"
          >
            <Settings size={18} className="text-foreground/70" />
          </button>
        </div>
      </div>

      {/* Profile Info */}
      <div className="px-5 py-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-2xl font-bold text-primary">
              {profile.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-foreground">{profile.name}</h2>
            <p className="text-sm text-muted-foreground">{profile.phone}</p>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
          </div>
        </div>

        {/* Loyalty Status */}
        <div className="bg-secondary rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-3">
            <Award size={24} className="text-primary" />
            <div>
              <p className="text-xs text-muted-foreground mb-1">Статус лояльности</p>
              <p className="font-semibold text-foreground">
                {profile.loyaltyStatus === "REGULAR" && "Обычный клиент"}
                {profile.loyaltyStatus === "REGULAR_PLUS" && "Постоянный клиент"}
                {profile.loyaltyStatus === "VIP" && "VIP клиент"}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-secondary rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-primary">{profile.visitCount}</p>
            <p className="text-xs text-muted-foreground">Посещений</p>
          </div>
          <div className="bg-secondary rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-primary">{profile.totalSpent.toLocaleString("ru")} ₽</p>
            <p className="text-xs text-muted-foreground">Потрачено</p>
          </div>
        </div>

        {/* Allergies */}
        {profile.allergies && (
          <div className="bg-secondary rounded-2xl p-4 mb-6">
            <p className="text-xs text-muted-foreground mb-2">Аллергии и ограничения</p>
            <p className="text-sm text-foreground">{profile.allergies}</p>
          </div>
        )}

        {/* Member Since */}
        <div className="bg-secondary rounded-2xl p-4 mb-6">
          <p className="text-xs text-muted-foreground mb-1">С нами с</p>
          <p className="text-sm font-medium text-foreground">
            {new Date(profile.memberSince).toLocaleDateString("ru-RU", {
              year: "numeric",
              month: "long",
              day: "numeric"
            })}
          </p>
        </div>
      </div>

      {/* Logout Button */}
      <div className="mt-auto px-5 pb-6">
        <button
          onClick={handleLogout}
          className="w-full py-4 rounded-2xl bg-destructive text-white font-semibold text-base flex items-center justify-center gap-2 active:scale-95 transition-transform"
          style={{ boxShadow: "0 4px 12px rgba(220,38,38,0.3)" }}
        >
          <LogOut size={18} />
          Выйти из аккаунта
        </button>
      </div>
    </div>
  );
}
