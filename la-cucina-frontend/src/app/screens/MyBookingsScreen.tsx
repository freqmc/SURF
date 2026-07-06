import { useState } from "react";
import { useNavigate } from "react-router";
import { ChefHat, Star, CalendarDays } from "lucide-react";
import { useApp } from "../AppContext";
import { CLASSES, BookingStatus } from "../mockData";
import { clsx } from "clsx";

const STATUS_CONFIG: Record<BookingStatus, { label: string; bg: string; text: string }> = {
  "Ожидает подтверждения": { label: "Ожидает", bg: "bg-amber-50", text: "text-amber-700" },
  "Подтверждена": { label: "Подтверждена", bg: "bg-green-50", text: "text-green-700" },
  "Завершена": { label: "Завершена", bg: "bg-muted", text: "text-muted-foreground" },
  "Отменена клиентом": { label: "Отменена вами", bg: "bg-red-50", text: "text-red-700" },
  "Отменена студией": { label: "Отменена студией", bg: "bg-red-50", text: "text-red-700" },
};

const ACTIVE: BookingStatus[] = ["Ожидает подтверждения", "Подтверждена"];
const HISTORY: BookingStatus[] = ["Завершена", "Отменена клиентом", "Отменена студией"];

export default function MyBookingsScreen() {
  const navigate = useNavigate();
  const { bookings, cancelBooking } = useApp();
  const [tab, setTab] = useState<"active" | "history">("active");
  const [cancelId, setCancelId] = useState<string | null>(null);

  const shown = bookings.filter(b => tab === "active" ? ACTIVE.includes(b.status) : HISTORY.includes(b.status));

  function confirmCancel() {
    if (cancelId) { cancelBooking(cancelId); setCancelId(null); }
  }

  return (
    <div className="flex flex-col bg-background min-h-full">
      {/* Header */}
      <div className="px-5 pt-4 pb-0">
        <h1 className="text-xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>Мои записи</h1>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden bg-muted p-1 mb-4">
          {([["active", "Активные"], ["history", "История"]] as const).map(([t, l]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx(
                "flex-1 py-2 text-sm font-semibold rounded-lg transition-all",
                tab === t ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
              )}
            >
              {l}
              {t === "active" && bookings.filter(b => ACTIVE.includes(b.status)).length > 0 && (
                <span className={clsx("ml-1.5 text-xs px-1.5 py-0.5 rounded-full", tab === "active" ? "bg-primary text-white" : "bg-muted-foreground/20 text-muted-foreground")}>
                  {bookings.filter(b => ACTIVE.includes(b.status)).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4" style={{ scrollbarWidth: "none" }}>
        {shown.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-3">
              <CalendarDays size={24} className="text-muted-foreground" />
            </div>
            <p className="font-semibold text-sm text-foreground/70 mb-1">
              {tab === "active" ? "Нет активных записей" : "История пуста"}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {tab === "active" ? "Запишитесь на первый мастер-класс!" : "Вы ещё не посещали классы"}
            </p>
            <button
              onClick={() => navigate("/")}
              className="px-5 py-3 rounded-2xl bg-primary text-white text-sm font-semibold"
              style={{ boxShadow: "0 4px 12px rgba(201,91,30,0.3)" }}
            >
              Выбрать класс
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {shown.map(booking => {
              const cls = CLASSES.find(c => c.id === booking.classId);
              if (!cls) return null;
              const sc = STATUS_CONFIG[booking.status];
              const canCancel = booking.status === "Подтверждена" || booking.status === "Ожидает подтверждения";
              const canRate = booking.status === "Завершена" && !booking.chefRating;

              return (
                <button
                  key={booking.id}
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                  className="bg-card rounded-2xl p-4 text-left w-full transition-all active:scale-[0.98]"
                  style={{ boxShadow: "0 2px 10px rgba(28,16,7,0.06)" }}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <img src={cls.images[0]} alt={cls.title} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm text-foreground leading-snug line-clamp-2 mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
                        {cls.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">{cls.date}, {cls.time}</p>
                    </div>
                    <span className={clsx("text-[10px] font-semibold px-2 py-1 rounded-full flex-shrink-0", sc.bg, sc.text)}>
                      {sc.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <ChefHat size={12} />
                      <span>{cls.chef}</span>
                      <span>·</span>
                      <span className="font-semibold text-foreground">{booking.totalPrice.toLocaleString("ru")} ₽</span>
                    </div>
                    <div className="flex gap-2">
                      {booking.status === "Отменена студией" && (
                        <span className="text-[10px] text-destructive font-medium flex items-center gap-1">⚠️ Студия отменила</span>
                      )}
                      {canRate && (
                        <button
                          onClick={e => { e.stopPropagation(); navigate(`/bookings/${booking.id}/rate`); }}
                          className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center gap-1"
                        >
                          <Star size={11} /> Оценить
                        </button>
                      )}
                      {canCancel && (
                        <button
                          onClick={e => { e.stopPropagation(); setCancelId(booking.id); }}
                          className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-semibold"
                        >
                          Отменить
                        </button>
                      )}
                      {booking.chefRating && (
                        <div className="flex items-center gap-0.5 text-xs text-muted-foreground">
                          <Star size={11} className="fill-accent text-accent" />
                          <span>Оценено</span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel modal */}
      {cancelId && (
        <div className="absolute inset-0 bg-black/40 flex items-end z-50">
          <div className="w-full bg-card rounded-t-3xl p-6" style={{ paddingBottom: "env(safe-area-inset-bottom, 24px)" }}>
            <h3 className="font-bold text-lg text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Отменить бронь?</h3>
            <p className="text-sm text-muted-foreground mb-6">Вы уверены, что хотите отменить запись?</p>
            <div className="flex flex-col gap-2.5">
              <button onClick={confirmCancel}
                className="w-full py-3.5 rounded-2xl bg-destructive text-white font-semibold"
              >Да, отменить</button>
              <button onClick={() => setCancelId(null)}
                className="w-full py-3.5 rounded-2xl border border-border text-foreground font-semibold"
              >Нет, оставить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
