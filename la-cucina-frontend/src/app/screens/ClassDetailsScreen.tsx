import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Clock, ChefHat, MapPin, Star, Users, Flame, Globe, ChevronDown, ChevronUp } from "lucide-react";
import { CLASSES } from "../mockData";
import { clsx } from "clsx";

const REVIEWS = [
  { name: "Анна К.", rating: 5, text: "Потрясающий класс! Андрей — невероятный профессионал, всё объяснял пошагово.", date: "3 июля" },
  { name: "Сергей М.", rating: 4, text: "Очень понравилось, блюдо получилось с первого раза. Приду ещё!", date: "25 июня" },
  { name: "Елена Т.", rating: 5, text: "Лучший вечер! Атмосфера студии, вкусный результат — рекомендую всем.", date: "18 июня" },
];

export default function ClassDetailsScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cls = CLASSES.find(c => c.id === id);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  if (!cls) return <div className="p-6 text-muted-foreground">Класс не найден</div>;

  const noSeats = cls.freeSeats === 0;

  return (
    <div className="flex flex-col bg-background">
      {/* Photo gallery */}
      <div className="relative">
        <img
          src={cls.images[photoIndex]}
          alt={cls.title}
          className="w-full object-cover"
          style={{ height: "260px" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
        >
          <ArrowLeft size={18} />
        </button>

        {/* Photo dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
          {cls.images.map((_, i) => (
            <button
              key={i}
              onClick={() => setPhotoIndex(i)}
              className={clsx("rounded-full transition-all", i === photoIndex ? "w-4 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/50")}
            />
          ))}
        </div>

        {/* Thumbnail strip */}
        <div className="absolute bottom-10 right-4 flex gap-1.5">
          {cls.images.map((img, i) => i !== photoIndex && (
            <button key={i} onClick={() => setPhotoIndex(i)}
              className="w-10 h-10 rounded-lg overflow-hidden border-2 border-white/40">
              <img src={img} className="w-full h-full object-cover" alt="" />
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-4 flex flex-col gap-5">
        {/* Title + badges */}
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h1 className="text-xl font-bold text-foreground leading-snug flex-1" style={{ fontFamily: "var(--font-display)" }}>
              {cls.title}
            </h1>
            {noSeats ? (
              <span className="px-2.5 py-1 bg-muted text-muted-foreground text-xs font-semibold rounded-full flex-shrink-0">Мест нет</span>
            ) : (
              <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full flex-shrink-0">Активен</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {expanded ? cls.description : cls.description.slice(0, 100) + "..."}
          </p>
          <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-primary text-xs font-semibold mt-1.5">
            {expanded ? <><ChevronUp size={13} /> Свернуть</> : <><ChevronDown size={13} /> Читать полностью</>}
          </button>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Clock, label: "Длительность", value: `${cls.durationHours} ч` },
            { icon: Flame, label: "Сложность", value: cls.difficulty },
            { icon: Globe, label: "Кухня", value: cls.cuisine },
            { icon: Users, label: "Свободные места", value: `${cls.freeSeats}/${cls.totalSeats}`, accent: cls.freeSeats <= 2 },
          ].map(({ icon: Icon, label, value, accent }) => (
            <div key={label} className="bg-secondary rounded-xl p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon size={15} className="text-primary" />
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground font-medium">{label}</div>
                <div className={clsx("text-sm font-semibold", accent ? "text-destructive" : "text-foreground")}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Chef */}
        <div className="flex items-center gap-3 bg-secondary rounded-xl p-3.5">
          <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <ChefHat size={20} className="text-primary" />
          </div>
          <div className="flex-1">
            <div className="text-[10px] text-muted-foreground font-medium">Шеф-повар</div>
            <div className="font-semibold text-sm text-foreground">{cls.chef}</div>
          </div>
          <div className="flex items-center gap-1">
            <Star size={14} className="fill-accent text-accent" />
            <span className="font-bold text-sm text-foreground">{cls.chefRating}</span>
          </div>
        </div>

        {/* Address */}
        <div className="flex items-center gap-3 bg-secondary rounded-xl p-3.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <MapPin size={15} className="text-primary" />
          </div>
          <div className="flex-1 text-sm font-medium text-foreground">{cls.address}</div>
          <button className="text-xs text-primary font-semibold flex-shrink-0">Маршрут</button>
        </div>

        {/* Ingredients */}
        <div>
          <h3 className="font-semibold text-sm text-foreground mb-2.5">Ингредиенты</h3>
          <div className="flex flex-wrap gap-2">
            {cls.ingredients.map(ing => (
              <span key={ing} className="px-3 py-1.5 bg-muted rounded-full text-xs font-medium text-foreground/80">{ing}</span>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div>
          <h3 className="font-semibold text-sm text-foreground mb-3">Отзывы клиентов</h3>
          <div className="flex flex-col gap-3">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-secondary rounded-xl p-3.5">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">{r.name[0]}</span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">{r.name}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} size={10} className={j < r.rating ? "fill-accent text-accent" : "text-muted"} />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{r.text}</p>
                <span className="text-[10px] text-muted-foreground mt-1 block">{r.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between py-2">
          <div>
            <div className="text-xs text-muted-foreground">Стоимость</div>
            <div className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
              {cls.price.toLocaleString("ru")} ₽
            </div>
          </div>
          <div className="text-xs text-muted-foreground text-right">
            Прокат:<br />
            <span className="font-semibold text-foreground">+{cls.rentPrice} ₽</span>
          </div>
        </div>

        {/* Bottom padding for sticky button */}
        <div className="h-4" />
      </div>

      {/* Sticky book button */}
      <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm border-t border-border px-5 py-3">
        <button
          onClick={() => !noSeats && navigate(`/class/${cls.id}/book`)}
          disabled={noSeats}
          className={clsx(
            "w-full py-4 rounded-2xl font-semibold text-base transition-all active:scale-95",
            noSeats
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-primary text-white"
          )}
          style={{ boxShadow: noSeats ? undefined : "0 4px 16px rgba(201,91,30,0.35)", fontFamily: "var(--font-body)" }}
        >
          {noSeats ? "Мест нет" : `Записаться · ${cls.price.toLocaleString("ru")} ₽`}
        </button>
      </div>
    </div>
  );
}
