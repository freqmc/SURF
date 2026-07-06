import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { classesApi } from "../api/classes";
import { bookingsApi } from "../api/bookings";
import { useApp } from "../AppContext";
import type { MasterClass } from "../mockData";

export default function BookingScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useApp();
  
  const [masterClass, setMasterClass] = useState<MasterClass | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  
  const [equipment, setEquipment] = useState<"own" | "rent">("own");
  const [tempAllergies, setTempAllergies] = useState(profile?.allergies || "");

  useEffect(() => {
    if (id) loadClass();
  }, [id]);

  const loadClass = async () => {
    try {
      setLoading(true);
      const data = await classesApi.getById(id!);
      setMasterClass(data);
    } catch (err) {
      setError("Не удалось загрузить мастер-класс");
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!masterClass || !id) return;
    
    setBooking(true);
    setError("");
    
    try {
      // ✅ КРИТИЧНО: преобразуем equipment в верхний регистр для backend
      const requestData = {
        classId: id,
        equipment: equipment.toUpperCase(), // "own" → "OWN", "rent" → "RENT"
        tempAllergies: tempAllergies || undefined,
      };
      
      console.log("📤 Отправляем данные бронирования:", requestData);
      
      await bookingsApi.create(requestData);
      
      console.log("✅ Бронирование успешно создано");
      navigate("/bookings");
    } catch (err: any) {
      console.error("❌ Ошибка бронирования:", err);
      const errorMessage = err.response?.data?.error || err.message || "Ошибка бронирования";
      setError(errorMessage);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!masterClass) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6">
        <AlertCircle size={48} className="text-destructive mb-4" />
        <p className="text-lg font-semibold mb-2">Мастер-класс не найден</p>
        <button
          onClick={() => navigate("/")}
          className="mt-4 px-6 py-3 bg-primary text-white rounded-xl"
        >
          Вернуться на главную
        </button>
      </div>
    );
  }

  const totalPrice = equipment === "rent" 
    ? masterClass.price + (masterClass.rentPrice || 0)
    : masterClass.price;

  return (
    <div className="min-h-screen bg-background">
      <div className="px-5 py-4 border-b border-border">
        <button
          onClick={() => navigate(`/class/${id}`)}
          className="flex items-center gap-2 text-foreground/70 hover:text-foreground"
        >
          <ArrowLeft size={20} />
          <span>Назад</span>
        </button>
      </div>

      <div className="px-5 py-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">Бронирование</h1>
        <p className="text-muted-foreground mb-6">{masterClass.title}</p>

        {error && (
          <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-xl">
            {error}
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">Оборудование</h2>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-secondary/50">
              <input
                type="radio"
                name="equipment"
                value="own"
                checked={equipment === "own"}
                onChange={(e) => setEquipment(e.target.value as "own" | "rent")}
                className="w-4 h-4 accent-primary"
              />
              <div className="flex-1">
                <p className="font-medium">Своё оборудование</p>
                <p className="text-sm text-muted-foreground">Принесите своё</p>
              </div>
              <span className="text-primary font-semibold">{masterClass.price} ₽</span>
            </label>

            {masterClass.rentPrice && (
              <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-secondary/50">
                <input
                  type="radio"
                  name="equipment"
                  value="rent"
                  checked={equipment === "rent"}
                  onChange={(e) => setEquipment(e.target.value as "own" | "rent")}
                  className="w-4 h-4 accent-primary"
                />
                <div className="flex-1">
                  <p className="font-medium">Аренда оборудования</p>
                  <p className="text-sm text-muted-foreground">Всё предоставим</p>
                </div>
                <span className="text-primary font-semibold">
                  {masterClass.price + masterClass.rentPrice} ₽
                </span>
              </label>
            )}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">Аллергии и ограничения</h2>
          <textarea
            value={tempAllergies}
            onChange={(e) => setTempAllergies(e.target.value)}
            placeholder="Укажите, если есть аллергии или пищевые ограничения"
            className="w-full p-4 border rounded-xl resize-none h-24"
          />
        </div>

        <div className="bg-secondary rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted-foreground">Мастер-класс:</span>
            <span className="font-medium">{masterClass.price} ₽</span>
          </div>
          {equipment === "rent" && masterClass.rentPrice && (
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">Аренда:</span>
              <span className="font-medium">+{masterClass.rentPrice} ₽</span>
            </div>
          )}
          <div className="border-t border-border pt-2 mt-2">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold">Итого:</span>
              <span className="text-2xl font-bold text-primary">{totalPrice} ₽</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleBooking}
          disabled={booking || masterClass.freeSeats === 0}
          className="w-full py-4 bg-primary text-white rounded-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {booking ? "Бронирование..." : masterClass.freeSeats === 0 ? "Нет мест" : "Подтвердить бронь"}
        </button>

        {masterClass.freeSeats > 0 && masterClass.freeSeats <= 3 && (
          <p className="text-center text-destructive text-sm mt-3">
            Осталось только {masterClass.freeSeats} мест!
          </p>
        )}
      </div>
    </div>
  );
}
