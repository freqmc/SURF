import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ChefHat, User, BookOpen } from "lucide-react";
import { classesApi } from "../api/classes";
import { useApp } from "../AppContext";
import { translateDifficulty } from "../utils/difficulty";
import type { MasterClass } from "../mockData";

const DIFFICULTY_FILTERS = ["Новичок", "Средний", "Высокий"];

export default function MainScreen() {
  const navigate = useNavigate();
  const { profile, isLoading } = useApp();
  const [classes, setClasses] = useState<MasterClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await classesApi.getAll();
      setClasses(data);
    } catch (err) {
      console.error("Failed to load classes:", err);
      setError("Не удалось загрузить расписание");
    } finally {
      setLoading(false);
    }
  };

  const toggleFilter = (filter: string) => {
    setActiveFilters(prev => 
      prev.includes(filter) 
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const filtered = classes.filter(c => {
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeFilters.length === 0) return true;
    
    const translatedDifficulty = translateDifficulty(c.difficulty);
    return activeFilters.includes(translatedDifficulty) || activeFilters.includes(c.cuisine);
  });

  if (isLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <ChefHat size={48} className="text-muted-foreground mb-4" />
        <p className="font-semibold mb-2">{error}</p>
        <button onClick={loadClasses} className="mt-4 px-6 py-3 bg-primary text-white rounded-xl">
          Повторить
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Мастер-классы</h1>
          <div className="flex gap-2">
            <button
              onClick={() => navigate("/bookings")}
              className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center"
            >
              <BookOpen size={20} />
            </button>
            <button
              onClick={() => navigate("/profile")}
              className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center"
            >
              <User size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-5 py-4">
        <input
          type="text"
          placeholder="Поиск мастер-классов..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 border rounded-xl"
        />
      </div>

      {/* Filters */}
      <div className="px-5 pb-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {DIFFICULTY_FILTERS.map(filter => (
            <button
              key={filter}
              onClick={() => toggleFilter(filter)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                activeFilters.includes(filter)
                  ? "bg-primary text-white"
                  : "bg-secondary text-foreground"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Classes list */}
      <div className="px-5 pb-6">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <ChefHat size={48} className="mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Мастер-классы не найдены</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(cls => (
              <button
                key={cls.id}
                onClick={() => navigate(`/class/${cls.id}`)}
                className="w-full text-left bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="relative">
                  <img
                    src={cls.images[0]}
                    alt={cls.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-background/90 px-3 py-1 rounded-full">
                    <span className="font-bold text-primary">{cls.price} ₽</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{cls.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <span>{cls.date}</span>
                    <span>•</span>
                    <span>{cls.time}</span>
                    <span>•</span>
                    <span>{cls.durationHours}ч</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-secondary rounded text-xs">
                        {translateDifficulty(cls.difficulty)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        👨‍🍳 {cls.chef}
                      </span>
                    </div>
                    <span className={`text-sm font-medium ${
                      cls.freeSeats === 0 ? "text-destructive" :
                      cls.freeSeats <= 2 ? "text-orange-500" :
                      "text-green-600"
                    }`}>
                      {cls.freeSeats}/{cls.totalSeats} мест
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
