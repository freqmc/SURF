# 🐛 La Cucina — Исправленные баги

Сборник ключевых проблем, возникших при разработке, и способов их решения. Документ полезен для понимания типичных подводных камней в стеке **Kotlin/Ktor + Exposed + React/TypeScript**.

---

## 📑 Содержание

1. [Пропажа фокуса при вводе текста (посимвольный ввод)](#1-пропажа-фокуса-при-вводе-текста)
2. [Ошибка `lc is undefined` в ProfileScreen](#2-ошибка-lc-is-undefined-в-profilescreen)
3. [Модуль `exposed-java-time` vs `exposed-javatime`](#3-модуль-exposed-java-time-vs-exposed-javatime)
4. [Exposed: `No set method providing array access`](#4-exposed-no-set-method-providing-array-access)
5. [Exposed: `Unresolved reference: eq` в deleteWhere](#5-exposed-unresolved-reference-eq-в-deletewhere)
6. [Миграции не запускались (таблицы не создавались)](#6-миграции-не-запускались)
7. [Koin: `NoBeanDefFoundException` для UserService](#7-koin-nobeandeffoundexception-для-userservice)
8. [Невозможно войти после выхода (нормализация телефона)](#8-невозможно-войти-после-выхода)
9. [Axios interceptor редиректил при неверном пароле](#9-axios-interceptor-редиректил-при-неверном-пароле)
10. [Валидация email блокировала вход](#10-валидация-email-блокировала-вход)
11. [Краш компонентов при `profile = null`](#11-краш-компонентов-при-profile--null)

---

## 1. Пропажа фокуса при вводе текста

### 🐛 Симптом
При вводе текста в поля авторизации (имя, email, телефон) **фокус терялся после каждого символа**. Пользователю приходилось заново кликать на поле, чтобы ввести следующую букву.

### 🔍 Причина
Компонент `Field` был объявлен **внутри** `AuthScreen`:

```tsx
// ❌ НЕПРАВИЛЬНО
export default function AuthScreen() {
  function Field({ name, label, ... }) { ... }  // Вложенный компонент!
  
  return <Field name="phone" ... />;
}
```

При каждом `setForm` весь `AuthScreen` перерисовывался, и React считал `Field` **новым компонентом** (так как функция пересоздавалась). Это приводило к unmount/mount → потере фокуса.

### ✅ Решение
Вынести `Field` **наружу** родительского компонента:

```tsx
// ✅ ПРАВИЛЬНО
function Field({ name, label, ... }) { ... }  // Отдельная функция

export default function AuthScreen() {
  return <Field name="phone" ... />;
}
```

### 📊 Эффект
| Было | Стало |
|------|-------|
| Фокус терялся после каждого символа | Ввод работает плавно |
| Ctrl+V не работал для вставки | Вставка работает корректно |

---

## 2. Ошибка `lc is undefined` в ProfileScreen

### 🐛 Симптом
```
Unexpected Application Error!
can't access property "nextTarget", lc is undefined
ProfileScreen.tsx:34
```

### 🔍 Причина
Несоответствие форматов `loyaltyStatus`:
- **Backend** возвращает enum: `"REGULAR"`, `"REGULAR_PLUS"`, `"VIP"`
- **Frontend** ожидал русские строки: `"Обычный клиент"`, `"Постоянный клиент"`

При поиске ключа в `LOYALTY_CONFIG` возвращался `undefined`, и обращение к `lc.nextTarget` падало.

### ✅ Решение
Обновить конфигурацию под enum-значения и добавить fallback:

```typescript
const LOYALTY_CONFIG: Record<string, {...}> = {
  "REGULAR":      { label: "Обычный клиент", ... },
  "REGULAR_PLUS": { label: "Постоянный клиент", ... },
  "VIP":          { label: "VIP клиент", ... },
};

// ✅ Fallback на случай неизвестного значения
const lc = LOYALTY_CONFIG[profile.loyaltyStatus] || LOYALTY_CONFIG["REGULAR"];
```

---

## 3. Модуль `exposed-java-time` vs `exposed-javatime`

### 🐛 Симптом
```
Could not find org.jetbrains.exposed:exposed-javatime:0.46.0
```

### 🔍 Причина
В Maven Central артефакт называется **`exposed-java-time`** (с дефисом), но Kotlin-пакет внутри — `org.jetbrains.exposed.sql.javatime` (без дефиса). Эта путаница привела к ошибке в `libs.versions.toml`.

### ✅ Решение
Правильная конфигурация в `gradle/libs.versions.toml`:

```toml
[libraries]
exposed-java-time = { module = "org.jetbrains.exposed:exposed-java-time", version.ref = "exposed" }
#                  ↑ Правильное имя артефакта (с дефисом)

[bundles]
exposed = [
    "exposed-core",
    "exposed-jdbc",
    "exposed-java-time"  # Ссылка на алиас (тоже с дефисом!)
]
```

### ⚠️ Важный нюанс
В TOML ключи-алиасы используют **дефисы** (`exposed-java-time`), а не точки. Gradle генерирует accessor как `libs.exposed.java.time`, но в `[bundles]` нужно писать **точно как в `[libraries]`**.

---

## 4. Exposed: `No set method providing array access`

### 🐛 Симптом
```
e: None of the following functions can be called with the arguments supplied:
  set(column: Column<TypeVariable(S)>, value: TypeVariable(S))
No set method providing array access
```

### 🔍 Причина
Несоответствие типов данных:
- В `Tables.kt` использовался `timestamp()` из `org.jetbrains.exposed.sql.javatime`
- В моделях использовался `kotlinx.datetime.Instant`
- При попытке записать `Instant` в `timestamp`-колонку типы не совпадали

### ✅ Решение
Использовать `java.time.Instant` с алиасами для избежания конфликтов:

```kotlin
import kotlinx.datetime.Instant as KotlinInstant
import java.time.Instant as JavaInstant

override suspend fun create(user: User): User = transaction {
    UsersTable.insert {
        // ✅ Конвертация Kotlin Instant → Java Instant
        it[memberSince] = JavaInstant.ofEpochMilli(user.memberSince.toEpochMilliseconds())
    }
    user
}

private fun ResultRow.toUser() = User(
    // ✅ Конвертация Java Instant → Kotlin Instant
    memberSince = KotlinInstant.fromEpochMilliseconds(this[UsersTable.memberSince].toEpochMilli())
)
```

---

## 5. Exposed: `Unresolved reference: eq` в deleteWhere

### 🐛 Симптом
```
Type mismatch: inferred type is Unit but Op<Boolean> was expected
Unresolved reference: eq
```

### 🔍 Причина
В Exposed 0.46.0 лямбды в `deleteWhere` и `update` **больше не предоставляют** `SqlExpressionBuilder` как неявный ресивер. Компилятор не видит функцию `eq`.

### ✅ Решение
Явно создать контекст через `Op.build`:

```kotlin
// ❌ НЕ РАБОТАЕТ в 0.46.0
override suspend fun delete(id: String): Boolean = transaction {
    UsersTable.deleteWhere { UsersTable.id eq id } > 0
}

// ✅ РАБОТАЕТ
override suspend fun delete(id: String): Boolean = transaction {
    UsersTable.deleteWhere { Op.build { UsersTable.id eq id } } > 0
}

override suspend fun update(user: User): User = transaction {
    UsersTable.update({ Op.build { UsersTable.id eq user.id } }) {
        it[name] = user.name
        // ...
    }
    user
}
```

---

## 6. Миграции не запускались

### 🐛 Симптом
```
org.postgresql.util.PSQLException: ERROR: relation "users" does not exist
```

Backend запускался, подключался к PostgreSQL, но таблицы не создавались.

### 🔍 Причина
В `Application.kt` строка с запуском миграций была **закомментирована**:

```kotlin
fun Application.module() {
    DatabaseConfig.init()
    // Migration.up()  ← ❌ Закомментировано!
    // SeedData.seedIfEmpty()
}
```

### ✅ Решение
Раскомментировать и добавить недостающие импорты:

```kotlin
import com.lacucina.data.datasource.Migration
import com.lacucina.data.datasource.SeedData

fun Application.module() {
    DatabaseConfig.init()
    Migration.up()           // ✅ Создание таблиц
    SeedData.seedIfEmpty()   // ✅ Тестовые данные
    // ...
}
```

### 💡 Улучшение
Использовать `createMissingTablesAndColumns` вместо `create` для идемпотентности:

```kotlin
SchemaUtils.createMissingTablesAndColumns(
    UsersTable, MasterClassesTable, BookingsTable
)
```

---

## 7. Koin: `NoBeanDefFoundException` для UserService

### 🐛 Симптом
```json
{
    "error": "NoBeanDefFoundException: No definition found for type 
             'com.lacucina.domain.service.UserService'"
}
```

### 🔍 Причина
При рефакторинге файл `AppModule.kt` не обновился, и Koin не знал о существовании `UserService`.

### ✅ Решение
Полная регистрация всех зависимостей:

```kotlin
val appModule = module {
    // Репозитории
    single<UserRepository>    { UserRepositoryImpl() }
    single<ClassRepository>   { ClassRepositoryImpl() }
    single<BookingRepository> { BookingRepositoryImpl() }

    // Сервисы (Koin автоматически передаст репозитории через get())
    single { AuthService(get()) }
    single { UserService(get()) }
    single { ClassService(get()) }
    single { BookingService(get(), get(), get()) }
}
```

---

## 8. Невозможно войти после выхода

### 🐛 Симптом
1. Пользователь регистрируется ✅
2. Выходит из аккаунта
3. Пытается войти с теми же данными ❌
4. Получает ошибку или страница перезагружается

### 🔍 Причина
Frontend отправлял телефон в формате `+7 (999) 123-45-67`, а в БД он мог сохраниться в другом формате. Поиск по точному совпадению не находил пользователя.

### ✅ Решение
**Двухуровневая нормализация** на backend:

```kotlin
// utils/PhoneUtils.kt
object PhoneUtils {
    fun normalize(phone: String): String {
        val cleaned = phone.replace(Regex("[^\\d+]"), "")
        return when {
            cleaned.startsWith("8") && cleaned.length == 11 -> "+7" + cleaned.substring(1)
            cleaned.startsWith("+7") -> cleaned
            cleaned.startsWith("7") && cleaned.length == 11 -> "+" + cleaned
            else -> cleaned
        }
    }
}

// AuthService.kt
suspend fun register(request: RegisterRequest): AuthResponse {
    val normalizedPhone = PhoneUtils.normalize(request.phone)  // ✅
    val existingUser = userRepository.findByPhone(normalizedPhone)
    // ...
}

suspend fun login(request: LoginRequest): AuthResponse {
    val normalizedPhone = PhoneUtils.normalize(request.phone)  // ✅
    val user = userRepository.findByPhone(normalizedPhone)
    // ...
}
```

### 📊 Результат
Любой из этих вводов теперь работает:
- `+7 (999) 123-45-67`
- `8 (999) 123-45-67`
- `+79991234567`
- `89991234567`

Все сохраняются как `+79991234567` в БД.

---

## 9. Axios interceptor редиректил при неверном пароле

### 🐛 Симптом
При вводе **неверного пароля** страница внезапно перезагружалась без показа сообщения об ошибке.

### 🔍 Причина
1. Backend возвращал `401 Unauthorized` при неверных данных
2. Axios interceptor перехватывал **любой** 401 и делал редирект на `/auth`:
   ```typescript
   if (error.response?.status === 401) {
     localStorage.clear();
     window.location.href = '/auth';  // ❌ Редирект даже при логине!
   }
   ```
3. Поскольку пользователь уже на `/auth`, страница просто перезагружалась

### ✅ Решение

**Backend:** Возвращать `400 Bad Request` для неверных данных (401 — только для истёкших токенов):

```kotlin
// AuthRoutes.kt
post("/login") {
    try {
        val response = authService.login(req)
        call.respond(HttpStatusCode.OK, ...)
    } catch (e: Exception) {
        // ✅ 400 вместо 401
        call.respond(HttpStatusCode.BadRequest, ApiResponse<AuthResponse>(
            success = false, 
            error = "Неверный телефон или пароль"
        ))
    }
}
```

**Frontend:** Игнорировать 401 на auth-эндпоинтах:

```typescript
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const isAuthEndpoint = error.config?.url?.includes('/auth/');
    
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.clear();
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);
```

---

## 10. Валидация email блокировала вход

### 🐛 Симптом
На вкладке **"Вход"** кнопка "Войти" ничего не делала, даже при верных данных. В консоли:

```
📋 Ошибки валидации: { email: "Некорректный формат email" }
```

### 🔍 Причина
Ошибочная логика в функции `validate()`:

```typescript
// ❌ БАГ: условие всегда true на вкладке login
if (tab === "login" || form.email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    e.email = "Некорректный формат email";
  }
}
```

Поскольку `tab === "login"` = `true`, блок выполнялся всегда, и пустой email (который не нужен при входе) не проходил валидацию.

### ✅ Решение
Проверять email **только на вкладке регистрации**:

```typescript
function validate() {
  const e: Record<string, string> = {};
  
  if (tab === "register" && form.name.trim().length < 2) {
    e.name = "Введите имя";
  }
  
  const phoneDigits = form.phone.replace(/\D/g, "");
  if (phoneDigits.length < 11) {
    e.phone = "Введите корректный номер";
  }
  
  // ✅ Email ТОЛЬКО при регистрации
  if (tab === "register") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = "Некорректный формат email";
    }
  }
  
  if (form.password.length < 8) {
    e.password = "Минимум 8 символов";
  }
  
  if (tab === "register" && !form.agree) {
    e.agree = "Необходимо согласие";
  }
  
  return e;
}
```

---

## 11. Краш компонентов при `profile = null`

### 🐛 Симптом
```
TypeError: can't access property "loyaltyStatus", profile is null
    ProfileScreen ProfileScreen.tsx:41
```

После входа приложение падало и редиректило обратно на `/auth`.

### 🔍 Причина
1. `AppContext` загружал `profile` и `bookings` через `Promise.all`
2. Пока шла загрузка, `profile = null`
3. Компоненты сразу пытались отрисовать `profile.loyaltyStatus`
4. 💥 Краш

### ✅ Решение

**AppContext:** Раздельная загрузка с обработкой ошибок:

```typescript
const loadUserData = async () => {
  setIsLoading(true);
  try {
    // Профиль — отдельный try/catch
    try {
      const profileData = await usersApi.getProfile();
      setProfile(profileData);
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
    
    // Бронирования — отдельный try/catch
    try {
      const bookingsData = await bookingsApi.getAll();
      setBookings(bookingsData);
    } catch (error) {
      setBookings([]);
    }
  } finally {
    setIsLoading(false);
  }
};
```

**ProfileScreen:** Защита от null и skeleton loader:

```tsx
export default function ProfileScreen() {
  const { profile, isLoading } = useApp();
  
  if (isLoading) {
    return <div className="animate-spin">Загрузка...</div>;
  }
  
  if (!profile) {
    return <div>Не удалось загрузить профиль</div>;
  }
  
  // Теперь можно безопасно обращаться к profile.*
  return <div>{profile.loyaltyStatus}</div>;
}
```

---

## 📊 Сводная таблица исправлений

| # | Категория | Сложность | Время на фикс |
|---|-----------|-----------|---------------|
| 1 | React | 🟢 Легко | 5 мин |
| 2 | Frontend/Backend маппинг | 🟡 Средне | 15 мин |
| 3 | Gradle/Exposed | 🔴 Сложно | 2 часа |
| 4 | Kotlin/Exposed типы | 🔴 Сложно | 3 часа |
| 5 | Exposed API | 🟡 Средне | 30 мин |
| 6 | Конфигурация | 🟢 Легко | 5 мин |
| 7 | Koin DI | 🟢 Легко | 10 мин |
| 8 | Бизнес-логика | 🟡 Средне | 1 час |
| 9 | UX/HTTP коды | 🟡 Средне | 45 мин |
| 10 | Логика валидации | 🟢 Легко | 15 мин |
| 11 | React State | 🟡 Средне | 30 мин |

---

## 🎯 Выводы

### Чему научились

1. **Всегда проверять имена артефактов в Maven** — пакет и artifact ID могут отличаться
2. **Не объявлять React-компоненты внутри других** — это убивает производительность и фокус
3. **Разделять HTTP-коды по смыслу**: 400 для bad input, 401 только для expired tokens
4. **Нормализовать пользовательский ввод на backend** — никогда не доверять формату от клиента
5. **Использовать `Op.build` в новых версиях Exposed** для лямбд WHERE
6. **Добавлять fallback-значения** при маппинге enum между backend и frontend
7. **Защищать компоненты от null** — проверка `if (!data)` перед отрисовкой

### Паттерны для будущего

- ✅ **Алиасы импортов** для избежания конфликтов (`java.time.Instant as JavaInstant`)
- ✅ **Раздельная загрузка** данных с независимыми `try/catch`
- ✅ **Skeleton loaders** для улучшения UX при загрузке
- ✅ **Утилиты нормализации** на backend для всех пользовательских данных
- ✅ **Подробное логирование** на backend + минимальное на frontend (безопасность)

---
