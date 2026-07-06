import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Clock, Users, ChefHat, Star, AlertCircle } from "lucide-react";
import { classesApi } from "../api/classes";
import { translateDifficulty } from "../utils/difficulty";
import type { MasterClass } from "../mockData";

export default function ClassDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [masterClass, setMasterClass] = useState<MasterClass | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) loadClass();
  }, [id]);

  const loadClass = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await classesApi.getById(id!);
      setMasterClass(data);
    } catch (err) {
      console.error("Failed to load class:", err);
      setError("Не удалось загрузить информацию о мастер-классе");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !masterClass) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <AlertCircle size={48} className="text-destructive mb-4" />
        <p className="font-semibold mb-2">{error || "Мастер-класс не найден"}</p>
        <button
          onClick={() => navigate("/")}
          className="mt-4 px-6 py-3 bg-primary text-white rounded-xl"
        >
          Вернуться на главную
        </button>
      </div>
    );
  }

  const isFull = masterClass.freeSeats === 0;
  const isAlmostFull = masterClass.freeSeats > 0 && masterClass.freeSeats <= 2;

  return (
    <div className="min-h-screen bg-background">
      {/* Header with back button */}
      <div className="px-5 py-4 border-b border-border flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold">Мастер-класс</h1>
      </div>

      {/* Main image */}
      <div className="relative">
        <img
          src={masterClass.images?.[0] || "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800"}
          alt={masterClass.title}
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex gap-2 mb-2">
            {masterClass.isNew && (
              <span className="px-2 py-1 bg-primary text-white text-xs font-bold rounded-full">
                Новинка
              </span>
            )}
            {masterClass.isHit && (
              <span className="px-2 py-1 bg-accent text-foreground text-xs font-bold rounded-full">
                Хит
              </span>
            )}
            {isAlmostFull && (
              <span className="px-2 py-1 bg-destructive text-white text-xs font-bold rounded-full">
                Последние места
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold text-white drop-shadow-lg">
            {masterClass.title}
          </h2>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-6">
        {/* Price */}
        <div className="mb-6">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-primary">
              {masterClass.price.toLocaleString("ru")} ₽
            </span>
            <span className="text-sm text-muted-foreground">/ человек</span>
          </div>
          {masterClass.rentPrice && (
            <p className="text-sm text-muted-foreground mt-1">
              + {masterClass.rentPrice.toLocaleString("ru")} ₽ за аренду оборудования
            </p>
          )}
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-secondary rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock size={16} />
              <span className="text-xs">Дата и время</span>
            </div>
            <p className="font-semibold text-sm">{masterClass.date}</p>
            <p className="text-sm text-muted-foreground">{masterClass.time}</p>
          </div>

          <div className="bg-secondary rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock size={16} />
              <span className="text-xs">Длительность</span>
            </div>
            <p className="font-semibold text-sm">{masterClass.durationHours} часа</p>
          </div>

          <div className="bg-secondary rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users size={16} />
              <span className="text-xs">Места</span>
            </div>
            <p className={`font-semibold text-sm ${
              isFull ? "text-destructive" : isAlmostFull ? "text-orange-500" : "text-green-600"
            }`}>
              {isFull ? "Мест нет" : `${masterClass.freeSeats} из ${masterClass.totalSeats}`}
            </p>
          </div>

          <div className="bg-secondary rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Star size={16} />
              <span className="text-xs">Сложность</span>
            </div>
            <p className="font-semibold text-sm">
              {translateDifficulty(masterClass.difficulty)}
            </p>
          </div>
        </div>

        {/* Chef info */}
        <div className="bg-secondary rounded-xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <ChefHat size={24} className="text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground mb-0.5">Шеф-повар</p>
              <p className="font-semibold">{masterClass.chef}</p>
              {masterClass.chefRating && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                  <Star size={12} className="fill-accent text-accent" />
                  <span>{masterClass.chefRating}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {masterClass.description && (
          <div className="mb-6">
            <h3 className="font-semibold text-lg mb-2">О мастер-классе</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {masterClass.description}
            </p>
          </div>
        )}

        {/* What's included */}
        <div className="mb-6">
          <h3 className="font-semibold text-lg mb-3">Что входит в стоимость</h3>
          <ul className="space-y-2">
            <li className="flex items-start gap-2 text-sm">
              <span className="text-primary mt-0.5">✓</span>
              <span>Все ингредиенты для приготовления</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="text-primary mt-0.5">✓</span>
              <span>Рабочее место и базовое оборудование</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="text-primary mt-0.5">✓</span>
              <span>Фартук и все необходимые принадлежности</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="text-primary mt-0.5">✓</span>
              <span>Дегустация приготовленных блюд</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="text-primary mt-0.5">✓</span>
              <span>Рецепты для повторения дома</span>
            </li>
          </ul>
        </div>

        {/* CTA Button */}
        <div className="sticky bottom-0 bg-background pt-4 pb-2 border-t border-border -mx-5 px-5">
          <button
            onClick={() => navigate(`/class/${id}/book`)}
            disabled={isFull}
            className="w-full py-4 bg-primary text-white rounded-2xl font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-transform"
            style={{ boxShadow: "0 4px 16px rgba(201,91,30,0.35)" }}
          >
            {isFull ? "Мест нет" : "Забронировать место"}
          </button>
          {!isFull && isAlmostFull && (
            <p className="text-center text-destructive text-xs mt-2 font-medium">
              ⚠️ Осталось только {masterClass.freeSeats} {masterClass.freeSeats === 1 ? "место" : "места"}!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
