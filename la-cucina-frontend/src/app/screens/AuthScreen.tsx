import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, ChefHat } from "lucide-react";
import { useApp } from "../AppContext";
import { authApi } from "../api/auth";
import { clsx } from "clsx";
import { useEffect } from "react";

// ✅ ИСПРАВЛЕНО: Функция вынесена наружу и обернута в useCallback не нужна, 
// так как это чистая функция, но важно, чтобы она не была внутри компонента
function formatPhone(val: string) {
  let digits = val.replace(/\D/g, "");
  
  if (digits.startsWith("8")) {
    digits = "7" + digits.slice(1);
  } else if (!digits.startsWith("7") && digits.length > 0) {
    digits = "7" + digits;
  }
  
  digits = digits.slice(0, 11);
  
  if (digits.length === 0) return "";
  
  let result = "+7";
  if (digits.length > 1) result += " (" + digits.slice(1, 4);
  if (digits.length >= 4) result += ") " + digits.slice(4, 7);
  if (digits.length >= 7) result += "-" + digits.slice(7, 9);
  if (digits.length >= 9) result += "-" + digits.slice(9, 11);
  
  return result;
}

export default function AuthScreen() {
   const { isAuthenticated, isLoading } = useApp();
  const navigate = useNavigate();

  // Если пользователь уже авторизован — редирект на главную
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);
  const { login, register } = useApp();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", agree: false });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
  const e: Record<string, string> = {};
  
  // Имя проверяем только при регистрации
  if (tab === "register" && form.name.trim().length < 2) {
    e.name = "Введите имя (минимум 2 символа)";
  }
  
  // Телефон проверяем всегда
  const phoneDigits = form.phone.replace(/\D/g, "");
  if (phoneDigits.length < 11) {
    e.phone = "Введите корректный номер телефона";
  }
  
  // ✅ ИСПРАВЛЕНО: email проверяем ТОЛЬКО при регистрации
  if (tab === "register") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = "Некорректный формат email";
    }
  }
  
  // Пароль проверяем всегда
  if (form.password.length < 8) {
    e.password = "Минимум 8 символов";
  }
  
  // Согласие проверяем только при регистрации
  if (tab === "register" && !form.agree) {
    e.agree = "Необходимо согласие";
  }
  
  return e;
}
 async function handleSubmit(event?: React.FormEvent) {
  if (event) event.preventDefault();
  
  const validationErrors = validate();
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }
  
  setLoading(true);
  setError("");
  
  try {
    const response = tab === "login"
      ? await authApi.login({ phone: form.phone, password: form.password })
      : await authApi.register({
          name: form.name,
          phone: form.phone,
          email: form.email,
          password: form.password,
        });
    
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    
    // ✅ Принудительная перезагрузка страницы
    window.location.href = "/";
    
  } catch (err: any) {
    const errorMessage = err.response?.data?.error 
      || err.message 
      || "Ошибка авторизации. Попробуйте ещё раз.";
    setError(errorMessage);
  } finally {
    setLoading(false);
  }
}  // ✅ ИСПРАВЛЕНО: Field теперь обычный JSX, а не отдельный компонент внутри
  // Это предотвращает потерю фокуса при ререндере
  const renderField = (name: string, label: string, type = "text", placeholder: string, error?: string) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">{label}</label>
      <div className="relative">
        <input
          type={type}
          value={form[name as keyof typeof form] as string}
          onChange={(e) => {
            let value = e.target.value;
            if (name === "phone") {
              value = formatPhone(value);
            }
            setForm(p => ({ ...p, [name]: value }));
            setErrors(p => ({ ...p, [name]: "" }));
          }}
          placeholder={placeholder}
          className={clsx(
            "w-full px-4 py-3 rounded-xl text-sm font-medium bg-input-background outline-none transition-all border",
            error ? "border-destructive" : "border-transparent focus:border-primary"
          )}
          style={{ fontFamily: "var(--font-body)" }}
        />
        {name === "password" && (
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground p-1"
          >
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <span className="text-xs text-destructive">{error}</span>}
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-background">
      {/* Hero */}
      <div className="px-6 pt-6 pb-8 text-center" style={{ background: "linear-gradient(160deg, #FFF1E4 0%, #FEFAF4 100%)" }}>
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-lg" style={{ boxShadow: "0 8px 24px rgba(201,91,30,0.3)" }}>
          <ChefHat size={30} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
          {tab === "login" ? "С возвращением!" : "Добро пожаловать!"}
        </h1>
        <p className="text-sm text-muted-foreground">Студия кулинарных мастер-классов</p>
      </div>

      {/* Tabs */}
      <div className="px-6 pt-2">
        <div className="flex rounded-xl overflow-hidden bg-muted p-1 mb-6">
          {(["login", "register"] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setErrors({}); setError(""); }}
              className={clsx(
                "flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all",
                tab === t ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
              )}
            >
              {t === "login" ? "Вход" : "Регистрация"}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          {tab === "register" && renderField("name", "Имя", "text", "Ваше имя", errors.name)}
          
          {renderField("phone", "Телефон", "tel", "+7 (___) ___-__-__", errors.phone)}
          
          {tab === "register" && renderField("email", "Email", "email", "example@mail.com", errors.email)}
          
          {renderField("password", "Пароль", showPass ? "text" : "password", "Минимум 8 символов", errors.password)}
          
          {tab === "login" && (
            <button className="text-xs text-primary font-medium text-right -mt-2">Забыли пароль?</button>
          )}
          {tab === "register" && (
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="agree"
                checked={form.agree}
                onChange={e => { setForm(p => ({ ...p, agree: e.target.checked })); setErrors(p => ({ ...p, agree: "" })); }}
                className="mt-0.5 w-4 h-4 accent-primary"
              />
              <label htmlFor="agree" className="text-xs text-muted-foreground leading-snug">
                Я согласен с{" "}
                <span className="text-primary font-medium">Политикой конфиденциальности</span>
                {" "}и{" "}
                <span className="text-primary font-medium">Условиями использования</span>
              </label>
            </div>
          )}
          {errors.agree && <span className="text-xs text-destructive -mt-3">{errors.agree}</span>}
        </div>
      </div>

      <div className="mt-auto px-6 pb-6 pt-6">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 rounded-2xl bg-primary text-white font-semibold text-base transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
          style={{ boxShadow: "0 4px 16px rgba(201,91,30,0.35)", fontFamily: "var(--font-body)" }}
        >
          {loading ? (
            <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeLinecap="round" opacity="0.3"/>
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
            </svg>
          ) : (tab === "login" ? "Войти" : "Зарегистрироваться")}
        </button>
      </div>
    </div>
  );
}
