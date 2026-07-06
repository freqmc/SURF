import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useApp } from "../AppContext";
import { clsx } from "clsx";

// ✅ ИСПРАВЛЕННАЯ функция форматирования телефона
function formatPhone(val: string) {
  // Удаляем всё кроме цифр
  let digits = val.replace(/\D/g, "");
  
  // Если начинается с 8 или 7, заменяем на 7 (для российского формата)
  if (digits.startsWith("8")) {
    digits = "7" + digits.slice(1);
  } else if (!digits.startsWith("7") && digits.length > 0) {
    digits = "7" + digits;
  }
  
  // Ограничиваем до 11 цифр (7 + 10 цифр номера)
  digits = digits.slice(0, 11);
  
  if (digits.length === 0) return "";
  
  // Форматируем: +7 (XXX) XXX-XX-XX
  let result = "+7";
  if (digits.length > 1) result += " (" + digits.slice(1, 4);
  if (digits.length >= 4) result += ") " + digits.slice(4, 7);
  if (digits.length >= 7) result += "-" + digits.slice(7, 9);
  if (digits.length >= 9) result += "-" + digits.slice(9, 11);
  
  return result;
}

export default function EditProfileScreen() {
  const navigate = useNavigate();
  const { profile, updateProfile } = useApp();
  const [form, setForm] = useState({
    name: profile.name,
    phone: profile.phone,
    email: profile.email,
    allergies: profile.allergies,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showUnsaved, setShowUnsaved] = useState(false);
  const MAX = 500;
  const hasChanges = form.name !== profile.name || form.phone !== profile.phone ||
    form.email !== profile.email || form.allergies !== profile.allergies;
  function validate() {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Минимум 2 символа";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 11) e.phone = "Некорректный формат телефона";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Некорректный формат email";
    if (form.allergies.length > MAX) e.allergies = `Сократите до ${MAX} символов`;
    return e;
  }
  function handleSave() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      updateProfile(form);
      setLoading(false);
      navigate(-1);
    }, 900);
  }
  function handleBack() {
    if (hasChanges) setShowUnsaved(true);
    else navigate(-1);
  }
  return (
    <div className="flex flex-col bg-background min-h-full relative">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <button onClick={handleBack} className="text-muted-foreground font-medium text-sm">Отмена</button>
        <h1 className="font-bold text-base text-foreground" style={{ fontFamily: "var(--font-display)" }}>Редактировать</h1>
        <button
          onClick={handleSave}
          disabled={!hasChanges || loading}
          className={clsx("text-sm font-semibold transition-colors", hasChanges && !loading ? "text-primary" : "text-muted-foreground")}
        >
          {loading ? "..." : "Сохранить"}
        </button>
      </div>
      <div className="flex flex-col gap-5 px-5 py-5 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
        {/* Fields */}
        {([
          { key: "name", label: "Имя", placeholder: "Ваше имя", type: "text" },
          { key: "phone", label: "Телефон", placeholder: "+7 (___) ___-__-__", type: "tel" },
          { key: "email", label: "Email", placeholder: "example@mail.com", type: "email" },
        ] as const).map(({ key, label, placeholder, type }) => (
          <div key={key} className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground/60 uppercase tracking-wider">{label}</label>
            <input
              type={type}
              value={form[key]}
              onChange={e => {
                // ✅ ИСПРАВЛЕНО: обрабатываем вставку строки для телефона
                const v = key === "phone" ? formatPhone(e.target.value) : e.target.value;
                setForm(p => ({ ...p, [key]: v }));
                setErrors(p => ({ ...p, [key]: "" }));
              }}
              placeholder={placeholder}
              className={clsx(
                "w-full px-4 py-3.5 rounded-xl text-sm font-medium bg-input-background outline-none border transition-colors",
                errors[key] ? "border-destructive" : "border-transparent focus:border-primary"
              )}
              style={{ fontFamily: "var(--font-body)" }}
            />
            {errors[key] && <span className="text-xs text-destructive flex items-center gap-1">⚠ {errors[key]}</span>}
          </div>
        ))}
        {/* Allergies */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground/60 uppercase tracking-wider">Пищевые ограничения</label>
            <span className={clsx("text-xs", form.allergies.length > MAX ? "text-destructive font-semibold" : "text-muted-foreground")}>
              {form.allergies.length}/{MAX}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Шеф учтёт при подготовке к классам</p>
          <textarea
            value={form.allergies}
            onChange={e => { setForm(p => ({ ...p, allergies: e.target.value })); setErrors(p => ({ ...p, allergies: "" })); }}
            placeholder="Например: орехи, лактоза, морепродукты"
            rows={4}
            className={clsx(
              "w-full px-4 py-3 rounded-xl text-sm bg-input-background outline-none resize-none border transition-colors",
              errors.allergies ? "border-destructive" : "border-transparent focus:border-primary"
            )}
            style={{ fontFamily: "var(--font-body)" }}
          />
          {errors.allergies && <span className="text-xs text-destructive">⚠ {errors.allergies}</span>}
        </div>
        <div className="h-2" />
      </div>
      {/* Sticky save */}
      <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm border-t border-border px-5 py-3">
        <button
          onClick={handleSave}
          disabled={!hasChanges || loading || form.allergies.length > MAX}
          className="w-full py-4 rounded-2xl bg-primary text-white font-semibold text-base transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          style={{ boxShadow: hasChanges ? "0 4px 16px rgba(201,91,30,0.35)" : undefined, fontFamily: "var(--font-body)" }}
        >
          {loading ? (
            <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeLinecap="round" opacity="0.3"/>
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
            </svg>
          ) : "Сохранить изменения"}
        </button>
      </div>
      {/* Unsaved changes modal */}
      {showUnsaved && (
        <div className="absolute inset-0 bg-black/40 flex items-end z-50">
          <div className="w-full bg-card rounded-t-3xl p-6">
            <h3 className="font-bold text-lg text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Сохранить изменения?</h3>
            <p className="text-sm text-muted-foreground mb-6">У вас есть несохранённые изменения.</p>
            <div className="flex flex-col gap-2.5">
              <button onClick={handleSave} className="w-full py-3.5 rounded-2xl bg-primary text-white font-semibold" style={{ boxShadow: "0 4px 12px rgba(201,91,30,0.3)" }}>Сохранить</button>
              <button onClick={() => navigate(-1)} className="w-full py-3.5 rounded-2xl border border-destructive text-destructive font-semibold">Не сохранять</button>
              <button onClick={() => setShowUnsaved(false)} className="w-full py-3 text-muted-foreground font-semibold text-sm">Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
