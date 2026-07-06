import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Star } from "lucide-react";
import { useApp } from "../AppContext";
import { CLASSES } from "../mockData";
import { clsx } from "clsx";

const LABELS = ["", "Ужасно", "Плохо", "Нормально", "Хорошо", "Великолепно"];

function StarRow({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  return (
    <div className="bg-secondary rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-sm text-foreground">{label}</span>
        <span className="text-xs text-muted-foreground font-medium min-w-[70px] text-right">
          {display > 0 ? LABELS[display] : "Нажмите на звезду"}
        </span>
      </div>
      <div className="flex gap-2 justify-center">
        {Array.from({ length: 5 }, (_, i) => i + 1).map(n => (
          <button
            key={n}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(n)}
            className="p-2 transition-transform active:scale-110"
          >
            <Star
              size={32}
              className={clsx(
                "transition-colors",
                n <= display ? "fill-accent text-accent" : "fill-muted text-muted"
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RatingScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bookings, rateBooking } = useApp();
  const booking = bookings.find(b => b.id === id);
  const cls = booking ? CLASSES.find(c => c.id === booking.classId) : null;

  const [chefRating, setChefRating] = useState(0);
  const [classRating, setClassRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const MAX = 500;

  if (!booking || !cls) return null;

  if (booking.chefRating) {
    return (
      <div className="flex flex-col bg-background min-h-full">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <button onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
          <h1 className="font-bold text-base" style={{ fontFamily: "var(--font-display)" }}>Ваш отзыв</h1>
        </div>
        <div className="flex flex-col items-center px-5 py-12 text-center">
          <div className="text-5xl mb-4">⭐</div>
          <h2 className="font-bold text-lg text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Отзыв уже оставлен</h2>
          <p className="text-sm text-muted-foreground">Спасибо за ваш отзыв!</p>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center bg-background min-h-full px-6 text-center">
        <div className="text-6xl mb-5" style={{ animation: "pop 0.4s ease-out both" }}>🎉</div>
        <h2 className="text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Спасибо за отзыв!</h2>
        <p className="text-sm text-muted-foreground">Ваше мнение помогает нам становиться лучше</p>
        <style>{`@keyframes pop { 0% { transform: scale(0.5); } 80% { transform: scale(1.1); } 100% { transform: scale(1); } }`}</style>
      </div>
    );
  }

  function handleSubmit() {
    if (!chefRating || !classRating) return;
    setLoading(true);
    setTimeout(() => {
      rateBooking(id!, chefRating, classRating, comment);
      setLoading(false);
      setDone(true);
      setTimeout(() => navigate("/bookings"), 1800);
    }, 1000);
  }

  return (
    <div className="flex flex-col bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        <button onClick={() => navigate(-1)}>
          <ArrowLeft size={20} className="text-foreground" />
        </button>
        <h1 className="font-bold text-base text-foreground" style={{ fontFamily: "var(--font-display)" }}>Оценить класс</h1>
      </div>

      <div className="flex flex-col gap-5 px-5 py-4 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
        {/* Context */}
        <div className="flex items-center gap-3">
          <img src={cls.images[0]} alt={cls.title} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
          <div>
            <h2 className="font-semibold text-sm text-foreground leading-snug mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
              {cls.title}
            </h2>
            <p className="text-xs text-muted-foreground">👨‍🍳 {cls.chef}</p>
          </div>
        </div>

        <StarRow value={chefRating} onChange={setChefRating} label="Оцените шефа" />
        <StarRow value={classRating} onChange={setClassRating} label="Оцените класс" />

        {/* Comment */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm text-foreground">Расскажите подробнее</span>
            <span className="text-xs text-muted-foreground">Необязательно</span>
          </div>
          <div className="relative">
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Что понравилось? Что можно улучшить?"
              rows={4}
              className={clsx(
                "w-full px-4 py-3 rounded-xl text-sm bg-input-background outline-none resize-none border transition-colors",
                comment.length > MAX ? "border-destructive" : "border-transparent focus:border-primary"
              )}
              style={{ fontFamily: "var(--font-body)" }}
            />
            <span className={clsx("absolute bottom-3 right-3 text-[10px]", comment.length > MAX ? "text-destructive" : "text-muted-foreground")}>
              {comment.length}/{MAX}
            </span>
          </div>
        </div>

        <div className="h-2" />
      </div>

      {/* Submit */}
      <div className="px-5 py-3 border-t border-border">
        <button
          onClick={handleSubmit}
          disabled={!chefRating || !classRating || loading || comment.length > MAX}
          className="w-full py-4 rounded-2xl bg-primary text-white font-semibold text-base transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          style={{ boxShadow: chefRating && classRating ? "0 4px 16px rgba(201,91,30,0.35)" : undefined, fontFamily: "var(--font-body)" }}
        >
          {loading ? (
            <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeLinecap="round" opacity="0.3"/>
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
            </svg>
          ) : "Отправить оценку"}
        </button>
        {(!chefRating || !classRating) && (
          <p className="text-xs text-muted-foreground text-center mt-2">Оцените и шефа, и класс</p>
        )}
      </div>
    </div>
  );
}
