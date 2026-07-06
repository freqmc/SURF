import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, MapPin, Clock, ChefHat, Wallet, Utensils, Star } from "lucide-react";
import { useApp } from "../AppContext";
import { CLASSES, BookingStatus } from "../mockData";
import { clsx } from "clsx";

const STATUS_CONFIG: Record<BookingStatus, { label: string; bg: string; text: string; icon: string }> = {
  "Ожидает подтверждения": { label: "Ожидает подтверждения", bg: "bg-amber-50", text: "text-amber-700", icon: "🕐" },
  "Подтверждена": { label: "Подтверждена", bg: "bg-green-50", text: "text-green-700", icon: "✓" },
  "Завершена": { label: "Завершена", bg: "bg-muted", text: "text-muted-foreground", icon: "🏁" },
  "Отменена клиентом": { label: "Отменена вами", bg: "bg-red-50", text: "text-red-700", icon: "✗" },
  "Отменена студией": { label: "Отменена студией", bg: "bg-red-50", text: "text-red-700", icon: "⚠️" },
};

export default function BookingDetailsScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bookings, cancelBooking } = useApp();
  const [showCancel, setShowCancel] = useState(false);

  const booking = bookings.find(b => b.id === id);
  if (!booking) return null;
  const cls = CLASSES.find(c => c.id === booking.classId);
  if (!cls) return null;

  const sc = STATUS_CONFIG[booking.status];
  const canCancel = booking.status === "Подтверждена" || booking.status === "Ожидает подтверждения";
  const canRate = booking.status === "Завершена" && !booking.chefRating;

  function doCancel() {
    cancelBooking(id!);
    setShowCancel(false);
    navigate(-1);
  }

  return (
    <div className="flex flex-col bg-background min-h-full relative">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center">
          <ArrowLeft size={20} className="text-foreground" />
        </button>
        <h1 className="font-bold text-base text-foreground" style={{ fontFamily: "var(--font-display)" }}>Детали записи</h1>
      </div>

      <div className="overflow-y-auto px-5 py-4 flex flex-col gap-4" style={{ scrollbarWidth: "none" }}>
        {/* Status */}
        <div className={clsx("flex items-center gap-3 p-4 rounded-2xl", sc.bg)}>
          <span className="text-2xl">{sc.icon}</span>
          <div>
            <div className={clsx("font-bold text-base", sc.text)}>{sc.label}</div>
            {booking.status === "Отменена студией" && booking.cancellationReason && (
              <p className="text-xs text-red-600 mt-0.5">Причина: {booking.cancellationReason}</p>
            )}
          </div>
        </div>

        {/* Class info */}
        <div className="bg-secondary rounded-2xl p-4">
          <div className="flex gap-3 mb-3">
            <img src={cls.images[0]} alt={cls.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
            <div>
              <h2 className="font-bold text-sm text-foreground leading-snug mb-1" style={{ fontFamily: "var(--font-display)" }}>
                {cls.title}
              </h2>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock size={12} />
                <span>{cls.date}, {cls.time} · {cls.durationHours} ч</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                <ChefHat size={12} />
                <span>{cls.chef}</span>
                <Star size={10} className="fill-accent text-accent" />
                <span>{cls.chefRating}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="bg-secondary rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <MapPin size={16} className="text-primary" />
          </div>
          <div className="flex-1">
            <div className="text-xs text-muted-foreground mb-0.5">Адрес студии</div>
            <div className="text-sm font-medium text-foreground">{cls.address}</div>
          </div>
          <button className="text-xs text-primary font-semibold flex-shrink-0">Маршрут</button>
        </div>

        {/* Params */}
        <div className="bg-secondary rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Utensils size={15} className="text-muted-foreground flex-shrink-0" />
            <div>
              <div className="text-xs text-muted-foreground">Экипировка</div>
              <div className="text-sm font-medium text-foreground">
                {booking.equipment === "own" ? "Своя экипировка" : `Прокат (+${cls.rentPrice} ₽)`}
              </div>
            </div>
          </div>
          {(booking.permanentAllergies || booking.tempAllergies) && (
            <div className="flex items-start gap-2.5">
              <span className="text-base flex-shrink-0">🥜</span>
              <div>
                <div className="text-xs text-muted-foreground">Аллергии (шеф уведомлён)</div>
                {booking.permanentAllergies && (
                  <div className="text-sm font-medium text-foreground">{booking.permanentAllergies}</div>
                )}
                {booking.tempAllergies && (
                  <div className="text-sm text-muted-foreground italic">{booking.tempAllergies}</div>
                )}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2.5 border-t border-border pt-3">
            <Wallet size={15} className="text-muted-foreground flex-shrink-0" />
            <div className="flex-1">
              <div className="text-xs text-muted-foreground">Итого к оплате в студии</div>
              <div className="text-base font-bold text-primary" style={{ fontFamily: "var(--font-display)" }}>
                {booking.totalPrice.toLocaleString("ru")} ₽
              </div>
            </div>
          </div>
        </div>

        {/* Rating if done */}
        {booking.chefRating && (
          <div className="bg-secondary rounded-2xl p-4">
            <h3 className="font-semibold text-sm text-foreground mb-3">Ваша оценка</h3>
            <div className="flex gap-4 mb-2">
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Шеф</div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className={i < booking.chefRating! ? "fill-accent text-accent" : "text-muted"} />
                  ))}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Класс</div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className={i < (booking.classRating || 0) ? "fill-accent text-accent" : "text-muted"} />
                  ))}
                </div>
              </div>
            </div>
            {booking.ratingComment && (
              <p className="text-xs text-muted-foreground italic leading-relaxed">{booking.ratingComment}</p>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-5 pb-5 pt-2 flex flex-col gap-2.5 border-t border-border mt-auto">
        {canRate && (
          <button
            onClick={() => navigate(`/bookings/${id}/rate`)}
            className="w-full py-3.5 rounded-2xl bg-primary text-white font-semibold flex items-center justify-center gap-2"
            style={{ boxShadow: "0 4px 12px rgba(201,91,30,0.3)" }}
          >
            <Star size={16} /> Оценить класс
          </button>
        )}
        {canCancel && (
          <button
            onClick={() => setShowCancel(true)}
            className="w-full py-3 rounded-2xl border border-destructive text-destructive font-semibold text-sm"
          >
            Отменить бронь
          </button>
        )}
        <button
          onClick={() => {}}
          className="w-full py-3 rounded-2xl bg-secondary text-muted-foreground font-semibold text-sm"
        >
          Связаться с поддержкой
        </button>
      </div>

      {/* Cancel confirm */}
      {showCancel && (
        <div className="absolute inset-0 bg-black/40 flex items-end z-50">
          <div className="w-full bg-card rounded-t-3xl p-6">
            <h3 className="font-bold text-lg text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Отменить бронь?</h3>
            <p className="text-sm text-muted-foreground mb-6">Вы уверены? Это действие необратимо.</p>
            <div className="flex flex-col gap-2.5">
              <button onClick={doCancel} className="w-full py-3.5 rounded-2xl bg-destructive text-white font-semibold">Да, отменить</button>
              <button onClick={() => setShowCancel(false)} className="w-full py-3.5 rounded-2xl border border-border text-foreground font-semibold">Нет, оставить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
