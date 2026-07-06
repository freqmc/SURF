import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { CalendarDays, Bell } from "lucide-react";

export default function ConfirmationScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { classTitle, classDate, classTime } = (location.state as any) || {};
  const [visible, setVisible] = useState(false);
  const [confetti, setConfetti] = useState<{ x: number; y: number; color: string; rot: number }[]>([]);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    setConfetti(Array.from({ length: 16 }, (_, i) => ({
      x: 20 + Math.random() * 60,
      y: -10 - Math.random() * 20,
      color: ["#C95B1E", "#E8A86A", "#4CAF50", "#FFC107", "#EF5350"][i % 5],
      rot: Math.random() * 360,
    })));
  }, []);

  return (
    <div className="flex flex-col min-h-full bg-background relative overflow-hidden">
      {/* Confetti */}
      {confetti.map((c, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-sm"
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            backgroundColor: c.color,
            transform: `rotate(${c.rot}deg)`,
            animation: `fall 1.2s ease-out ${i * 0.06}s forwards`,
            opacity: 0,
          }}
        />
      ))}

      <div className={`flex flex-col items-center px-6 pt-16 pb-8 transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
        {/* Success icon */}
        <div
          className="w-24 h-24 rounded-full bg-primary flex items-center justify-center mb-6"
          style={{ boxShadow: "0 8px 32px rgba(201,91,30,0.4)", animation: "pop 0.5s cubic-bezier(.36,.07,.19,.97) both" }}
        >
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <path d="M8 20l9 9 15-15" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
              style={{ strokeDasharray: 40, strokeDashoffset: 0, animation: "draw 0.4s 0.3s ease-out both" }} />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-foreground text-center mb-2" style={{ fontFamily: "var(--font-display)" }}>
          Заявка отправлена!
        </h1>
        <p className="text-sm text-muted-foreground text-center mb-8 leading-relaxed">
          Ожидайте подтверждения от администратора студии
        </p>

        {/* Booking mini card */}
        {classTitle && (
          <div className="w-full bg-secondary rounded-2xl p-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <CalendarDays size={18} className="text-primary" />
              </div>
              <div>
                <div className="font-semibold text-sm text-foreground line-clamp-1" style={{ fontFamily: "var(--font-display)" }}>
                  {classTitle}
                </div>
                <div className="text-xs text-muted-foreground">{classDate}, {classTime}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 bg-amber-50 rounded-xl px-3 py-2">
              <span className="text-sm">🕐</span>
              <span className="text-xs text-amber-700 font-medium">Ожидает подтверждения</span>
            </div>
          </div>
        )}

        {/* Push notice */}
        <div className="w-full bg-muted rounded-2xl p-4 mb-8 flex items-start gap-3">
          <Bell size={18} className="text-primary flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Мы отправим push-уведомление, когда администратор подтвердит вашу запись
          </p>
        </div>

        <p className="text-xs text-muted-foreground mb-4 text-center">Обычно подтверждаем в течение 15 минут</p>
      </div>

      {/* Buttons */}
      <div className="mt-auto px-6 pb-6 flex flex-col gap-3">
        <button
          onClick={() => navigate("/bookings")}
          className="w-full py-4 rounded-2xl bg-primary text-white font-semibold text-base transition-all active:scale-95"
          style={{ boxShadow: "0 4px 16px rgba(201,91,30,0.35)", fontFamily: "var(--font-body)" }}
        >
          Мои записи
        </button>
        <button
          onClick={() => navigate("/")}
          className="w-full py-3.5 rounded-2xl border border-primary text-primary font-semibold text-base transition-all active:scale-95"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Посмотреть расписание
        </button>
      </div>

      <style>{`
        @keyframes fall { to { transform: translateY(200px) rotate(720deg); opacity: 0; } }
        @keyframes pop { 0% { transform: scale(0.6); } 70% { transform: scale(1.1); } 100% { transform: scale(1); } }
        @keyframes draw { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
      `}</style>
    </div>
  );
}
