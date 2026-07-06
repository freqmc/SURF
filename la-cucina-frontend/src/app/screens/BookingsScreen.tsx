import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Calendar, ChefHat } from "lucide-react";
import { bookingsApi } from "../api/bookings";
import type { Booking } from "../mockData";

export default function BookingsScreen() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await bookingsApi.getAll();
      setBookings(data);
    } catch (err) {
      console.error("Failed to load bookings:", err);
      setError("Не удалось загрузить бронирования");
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold">Мои бронирования</h1>
        </div>
      </div>

      <div className="px-5 py-6">
        {error && (
          <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-xl">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <Calendar size={48} className="mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">У вас пока нет бронирований</p>
            <button
              onClick={() => navigate("/")}
              className="px-6 py-3 bg-primary text-white rounded-xl"
            >
              Записаться на мастер-класс
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(booking => (
              <div
                key={booking.id}
                className="bg-card rounded-2xl p-4 shadow-sm"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">
                      {booking.classTitle || "Мастер-класс"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {new Date(booking.createdAt).toLocaleDateString("ru-RU", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    booking.status === "CONFIRMED" ? "bg-green-100 text-green-700" :
                    booking.status === "CANCELLED" ? "bg-red-100 text-red-700" :
                    "bg-yellow-100 text-yellow-700"
                  }`}>
                    {booking.status === "CONFIRMED" ? "Подтверждено" :
                     booking.status === "CANCELLED" ? "Отменено" :
                     "Ожидает"}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <ChefHat size={16} />
                    <span>{booking.equipment === "rent" ? "Аренда" : "Своё"}</span>
                  </div>
                </div>

                {booking.tempAllergies && (
                  <div className="mb-3 p-3 bg-secondary/50 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Аллергии:</p>
                    <p className="text-sm">{booking.tempAllergies}</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <span className="text-lg font-bold text-primary">
                    {booking.totalPrice} ₽
                  </span>
                  {booking.status !== "CANCELLED" && (
                    <button
                      onClick={() => {
                        // TODO: Implement cancellation
                        alert("Функция отмены в разработке");
                      }}
                      className="px-4 py-2 text-sm text-destructive border border-destructive rounded-lg"
                    >
                      Отменить
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
