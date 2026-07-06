# 🍳 La Cucina — Реализованные возможности

Полноценное приложение для студии кулинарных мастер-классов с backend на Kotlin/Ktor и frontend на React/TypeScript.

## 📊 Обзор проекта

| Компонент | Технологии | Статус |
|-----------|------------|--------|
| **Backend** | Kotlin 1.9, Ktor 2.3, Exposed ORM, PostgreSQL 16, Koin DI, JWT | ✅ Готов |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Axios, React Router | ✅ Готов |
| **Инфраструктура** | Docker, Docker Compose, HikariCP | ✅ Готово |

---

## 🚀 Ключевые реализованные фичи

### 1️⃣ JWT-аутентификация с умной нормализацией телефонов

**Проблема:** Пользователи вводят телефоны в разных форматах (`+7 (999) 123-45-67`, `89991234567`, `+79991234567`), что приводило к дубликатам в БД и невозможности входа.

**Решение:** Двухуровневая система нормализации + защищённые JWT-токены.

#### Backend: `PhoneUtils.kt`
```kotlin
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
```

#### Реализация:
- **Access token** — живёт 24 часа, используется для API-запросов
- **Refresh token** — живёт 30 дней, для обновления access
- **BCrypt хеширование** паролей (cost factor = 12)
- **Валидация JWT** через `JwtConfig.verifier`
- **Единый формат** телефона в БД: `+79991234567`

#### Frontend: Axios interceptors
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

### 2️⃣ Clean Architecture с Exposed ORM

**Проблема:** Нужно разделить бизнес-логику, работу с БД и API-слой для тестируемости и масштабируемости.

**Решение:** Классическая трёхслойная архитектура с инверсией зависимостей через Koin.

```
src/main/kotlin/com/lacucina/
├── domain/                    # Бизнес-логика (не знает про БД)
│   ├── model/                 # User, Booking, MasterClass
│   ├── repository/            # Интерфейсы (контракты)
│   └── service/               # AuthService, BookingService...
├── data/                      # Реализация работы с БД
│   ├── dto/                   # Объекты передачи данных
│   └── datasource/            # Exposed таблицы + репозитории
└── api/                       # HTTP-слой
    └── routes/                # Ktor endpoints
```

#### Пример работы с БД (Exposed DSL):
```kotlin
override suspend fun create(user: User): User = transaction {
    UsersTable.insert {
        it[id] = user.id
        it[name] = user.name
        it[phone] = user.phone
        it[passwordHash] = user.passwordHash
        it[memberSince] = JavaInstant.ofEpochMilli(user.memberSince.toEpochMilliseconds())
    }
    user
}
```

#### Преимущества:
- ✅ **Тестируемость** — можно замокать `UserRepository` в unit-тестах
- ✅ **Заменяемость** — можно поменять PostgreSQL на MongoDB без изменения сервисов
- ✅ **Автоматические миграции** — `SchemaUtils.createMissingTablesAndColumns()`
- ✅ **Seed data** — при первом запуске добавляются тестовые мастер-классы

---

### 3️⃣ Полная Docker-инфраструктура с health checks

**Проблема:** Разработчикам нужно было быстро развернуть весь стек (БД + Backend) без ручной установки PostgreSQL.

**Решение:** `docker-compose.yml` с автоматическим запуском PostgreSQL и health checks.

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: lacucina
      POSTGRES_USER: lacucina_user
      POSTGRES_PASSWORD: secret_password
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U lacucina_user"]
      interval: 10s
      timeout: 5s
      retries: 5
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./la-cucina-backend
    depends_on:
      postgres:
        condition: service_healthy  # ⚡ Backend ждёт готовность БД!
    environment:
      DB_HOST: postgres
      JWT_SECRET: ${JWT_SECRET:-dev-secret}
```

#### Возможности:
- **Health check** — backend стартует только после готовности PostgreSQL
- **Volume persistence** — данные сохраняются между перезапусками
- **Multi-stage Dockerfile** — финальный образ ~150 МБ (на базе `eclipse-temurin:17-jre-alpine`)
- **Non-root user** — контейнер запускается от пользователя `appuser` (безопасность)
- **Одна команда для старта:** `docker-compose up -d`

---

### 4️⃣ React Frontend с устойчивой обработкой ошибок

**Проблема:** При медленной загрузке данных или ошибках API приложение падало с `TypeError: Cannot read property 'X' of null`.

**Решение:** Трёхуровневая защита в `AppContext` + skeleton loaders.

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

#### Что это даёт:
- ✅ Если `/users/me` упал — бронирования всё равно загрузятся
- ✅ Skeleton loader вместо пустого экрана при загрузке
- ✅ Friendly error UI с кнопкой "Повторить"
- ✅ Нет `null pointer` крашей в компонентах

---

## 📡 API Endpoints

### Аутентификация
| Метод | Endpoint | Описание | Auth |
|-------|----------|----------|------|
| `POST` | `/auth/register` | Регистрация | ❌ |
| `POST` | `/auth/login` | Вход | ❌ |

### Пользователи
| Метод | Endpoint | Описание | Auth |
|-------|----------|----------|------|
| `GET` | `/users/me` | Получить профиль | ✅ |
| `PATCH` | `/users/me` | Обновить профиль | ✅ |

### Мастер-классы
| Метод | Endpoint | Описание | Auth |
|-------|----------|----------|------|
| `GET` | `/classes` | Список всех классов | ❌ |
| `GET` | `/classes/:id` | Детали класса | ❌ |

### Бронирования
| Метод | Endpoint | Описание | Auth |
|-------|----------|----------|------|
| `GET` | `/bookings` | Мои бронирования | ✅ |
| `POST` | `/bookings` | Создать бронь | ✅ |
| `POST` | `/bookings/:id/cancel` | Отменить | ✅ |
| `POST` | `/bookings/:id/rate` | Оценить | ✅ |

---

## 🛠 Технический стек

### Backend
- **Kotlin 1.9.22** + **Ktor 2.3.12** — современный асинхронный фреймворк
- **Exposed 0.46.0** — type-safe SQL DSL для PostgreSQL
- **HikariCP** — connection pooling (10 connections)
- **Koin 3.5.3** — dependency injection
- **BCrypt** + **JWT (auth0)** — безопасность
- **Logback** — логирование

### Frontend
- **React 18** + **TypeScript** — UI
- **Vite** — молниеносная сборка
- **Tailwind CSS** — utility-first стили
- **React Router 6** — маршрутизация
- **Axios** — HTTP-клиент
- **Lucide React** — иконки

### Инфраструктура
- **PostgreSQL 16** (Alpine)
- **Docker** + **Docker Compose**
- **Gradle 8.5** + **Version Catalogs** (TOML)

---

## 🚀 Быстрый старт

### 1. Клонировать и запустить всё одной командой:
```bash
git clone <repo-url>
docker-compose up -d
```

### 2. Или запустить для разработки:
```bash
# Backend
cd la-cucina-backend
./gradlew run

# Frontend (в другом терминале)
cd surf-practice
pnpm dev
```

### 3. Открыть браузер:
- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:8080/health`
- PostgreSQL: `localhost:5432`

---

## 📦 Структура данных (PostgreSQL)

### Таблица `users`
```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(20) UNIQUE,        -- Нормализованный: +79991234567
    email VARCHAR(100) UNIQUE,
    password_hash VARCHAR(255),      -- BCrypt
    loyalty_status VARCHAR(50),      -- REGULAR / REGULAR_PLUS / VIP
    visit_count INTEGER DEFAULT 0,
    total_spent INTEGER DEFAULT 0,
    member_since TIMESTAMP
);
```

### Таблица `master_classes`
```sql
CREATE TABLE master_classes (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(200),
    chef VARCHAR(100),
    price INTEGER,
    free_seats INTEGER,
    difficulty VARCHAR(50),          -- NEWBIE / INTERMEDIATE / EXPERT
    cuisine VARCHAR(50)              -- ITALIAN / JAPANESE / FRENCH...
);
```

### Таблица `bookings`
```sql
CREATE TABLE bookings (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id),
    class_id VARCHAR(36) REFERENCES master_classes(id),
    status VARCHAR(50),              -- PENDING / CONFIRMED / COMPLETED / CANCELLED
    equipment VARCHAR(20),           -- OWN / RENT
    total_price INTEGER
);
```

---

## 🎯 Что можно добавить дальше

- [ ] **Email-верификация** при регистрации
- [ ] **WebSocket** для real-time обновлений статуса бронирования
- [ ] **Загрузка аватарок** в S3/Cloudinary
- [ ] **Админ-панель** для управления мастер-классами
- [ ] **Платежи** через Stripe/ЮKassa
- [ ] **Push-уведомления** через Firebase
- [ ] **CI/CD** через GitHub Actions
- [ ] **Monitoring** через Prometheus + Grafana

---