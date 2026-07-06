# Data Model

Описание основных сущностей системы, их связей и контрактов данных.  
Архитектура бэкенда является единственным источником истины (**NFR-02**). Мобильное приложение оперирует исключительно DTO (Data Transfer Objects) и не содержит бизнес-логики расчёта статусов, скидок или валидации правил.

---

## Описание сущностей

### 1. User & Profile
Разделение учётной записи и профиля обусловлено требованиями безопасности (**NFR-21**, **NFR-23**).

| Поле | Тип | Описание | Требование |
|------|-----|----------|------------|
| `phone_hash` | string | SHA-256 хеш телефона. Используется для поиска и входа. Оригинал не хранится | NFR-21 |
| `permanent_allergies_encrypted` | text | Зашифрованные AES-256 постоянные аллергии. Расшифровываются только при передаче шефу | NFR-21 |
| `loyalty_status` | enum | Рассчитывается на бэкенде по `total_spent`. Клиент получает готовое значение | BR-07, NFR-02 |
| `preferred_language` | string | Выбранный язык интерфейса. Сохраняется между сессиями | FR-14, US-13 |
| `push_enabled` | bool | Флаг разрешения Push-уведомлений. При false — предупреждение в UI | US-14, UC-09 A1 |

> ⚠️ **Безопасность:** Запрещено логировать содержимое `permanent_allergies_encrypted`, `full_name` и `phone_hash` (**NFR-23**).

### 2. Class (Slot)
Центральная сущность расписания. Все поля, связанные с доступностью, обновляются атомарно.

| Поле | Тип | Описание | Требование |
|------|-----|----------|------------|
| `available_spots` | integer | Уменьшается в транзакции бронирования. SELECT FOR UPDATE + DECREMENT | BR-01 |
| `rental_stock` | integer | Отдельный счётчик комплектов. Если 0 → фронтенд получает `is_rental_available: false` | BR-03 |
| `cancellation_reason` | text | Обязательно заполняется при `status = Cancelled`. Отображается в UI | FR-09, US-07 |
| `title`, `description` | jsonb | Мультиязычные поля для поддержки локализации | NFR-09, FR-14 |
| `final_price` | — | Не хранится в Class. Цена фиксируется в Booking на момент создания | BR-06 |

### 3. Booking
Связующая сущность. Содержит снимок состояния на момент бронирования.

| Поле | Тип | Описание | Требование |
|------|-----|----------|------------|
| `idempotency_key` | string (UUID v4) | Генерируется клиентом. Предотвращает двойные брони при плохой связи | NFR-18 |
| `temporary_allergies` | text | Живут только в контексте брони. Не копируются в профиль | US-04 |
| `final_price` | decimal | Зафиксированная цена (база + прокат - скидка). Не меняется при изменении цены класса | — |
| `status` | enum | См. State Machine ниже | FR-07, FR-08, FR-09 |

#### State Machine статусов брони

```
[Pending] ──(Admin confirm)──▶ [Confirmed] ──(end_time passed)──▶ [Completed]
    │                                │                                │
    ├──(Client cancel)──▶ [CancelledClient]   ├──(Client cancel ≥T-3h)──▶ [CancelledClient]
    │                                │                                │
    └──(Studio cancel)──▶ [CancelledStudio]   └──(Studio cancel)──▶ [CancelledStudio]
                                                                  │
                                                     [Completed] ──(rating submitted)──▶ [Rated]
```

- **Отмена клиентом (≥ T-3ч):** доступна для `Pending` и `Confirmed` (**BR-02**, **FR-08**)
- **Отмена студией:** возможна для любого активного статуса, обязательна причина (**FR-09**)
- **Повторная запись:** запрещена на слот со статусом `CancelledStudio` (**BR-04**)

### 4. Rating
Реализует двухуровневую систему оценки (**BR-05**).

| Поле | Назначение |
|------|-----------|
| `chef_score` | Влияет на `CHEF.avg_chef_rating`. Пересчёт асинхронный |
| `class_score` | Только для аналитики качества программ. Не влияет на рейтинг шефа |
| `booking_id` (UNIQUE) | Одна оценка на одну бронь. Защита от повторов на уровне БД |

### 5. NotificationToken
Поддержка Push-уведомлений (**NFR-33**, **UC-09**).

- Один пользователь может иметь несколько токенов (несколько устройств)
- Токен обновляется при каждом запуске приложения
- При ошибке доставки — токен помечается как невалидный

---

## API DTO vs Domain Model

Клиент никогда не работает с полной моделью БД. Используются специализированные DTO:

| Endpoint | Method | Request DTO | Response DTO | Примечание |
|----------|--------|-------------|--------------|------------|
| `/api/v1/slots` | GET | `SlotsFilterDto` | `SlotListItemDto[]` | Без ингредиентов, только превью |
| `/api/v1/slots/{id}` | GET | — | `SlotDetailsDto` | Полная информация + галерея |
| `/api/v1/bookings` | POST | `CreateBookingDto` | `BookingSummaryDto` | Возвращает ID и статус |
| `/api/v1/bookings/my` | GET | — | `MyBookingItemDto[]` | Группировка Active/History на бэкенде |
| `/api/v1/profile` | PATCH | `UpdateProfileDto` | `UserProfileDto` | Маскированный email/phone |
| `/api/v1/ratings` | POST | `CreateRatingDto` | `SuccessResponseDto` | Валидация прав на оценку |
| `/api/v1/auth/login` | POST | `LoginDto` | `AuthTokensDto` | Access + Refresh токены |
| `/api/v1/auth/refresh` | POST | `RefreshTokenDto` | `AuthTokensDto` | Silent refresh (NFR-22) |

### Пример CreateBookingDto
```json
{
  "class_id": "uuid",
  "equipment_type": "rental",
  "temporary_allergies": "аллергия на клубнику",
  "permanent_allergies_override": null,
  "idempotency_key": "uuid-v4"
}
```

### Пример SlotListItemDto
```json
{
  "id": "uuid",
  "title": "Итальянская паста",
  "start_time": "2026-07-10T19:00:00Z",
  "chef_name": "Иван Петров",
  "chef_rating": 4.8,
  "available_spots": 3,
  "total_spots": 8,
  "price": 3500,
  "photo_url": "https://...",
  "difficulty": "Beginner",
  "is_rental_available": true
}
```

---

## Требования к хранению данных

| Требование | Источник | Реализация |
|------------|----------|------------|
| Шифрование PII | NFR-21 | `permanent_allergies_encrypted` хранится в AES-256. Ключи в KMS |
| Хэширование телефонов | NFR-21 | SHA-256 + salt. Поиск по хешу |
| Запрет логирования | NFR-23 | Middleware фильтрует чувствительные поля из логов |
| JWT-токены | NFR-22 | Access: 15 мин, Refresh: 30 дней. Хранятся в Keychain/Keystore |
| Certificate Pinning | NFR-20 | TLS 1.2+, pinning сертификата сервера |
| Идемпотентность | NFR-18 | UNIQUE constraint на `idempotency_key` в таблице Bookings |
| Локализация | NFR-09, FR-14 | JSONB-поля для мультиязычного контента |
| Аналитика на бэкенде | NFR-08 | Приложение отправляет события, метрики считаются на сервере |

---

## Индексация и производительность

| Таблица | Индекс | Тип | Назначение |
|---------|--------|-----|------------|
| `bookings` | `(user_id, status)` | B-tree | Быстрый запрос «Мои записи» (US-09) |
| `bookings` | `(class_id, status)` | B-tree | Проверка повторной записи (BR-04) |
| `bookings` | `idempotency_key` | Unique | Защита от дублей (NFR-18) |
| `classes` | `(start_time, status)` | B-tree | Запрос слотов на 7 дней (FR-01, NFR-03) |
| `ratings` | `booking_id` | Unique | Одна оценка на бронь (BR-05) |
| `notification_tokens` | `(user_id)` | B-tree | Поиск токенов для Push (NFR-33) |

---

## Связь с бизнес-правилами

| Бизнес-правило | Обеспечение в модели данных |
|----------------|----------------------------|
| **BR-01** Атомарная проверка мест | `available_spots` обновляется в транзакции с SELECT FOR UPDATE |
| **BR-02** Дедлайн отмены T-3ч | Проверка `start_time - NOW() >= 3h` на бэкенде при DELETE |
| **BR-03** Лимит проката | `rental_stock` проверяется и уменьшается в той же транзакции |
| **BR-04** Запрет повторной записи | Статус `CancelledStudio` в Class блокирует POST /bookings |
| **BR-05** Двухуровневая оценка | Раздельные поля `chef_score` и `class_score` в Rating |
| **BR-06** Нет онлайн-оплаты | Отсутствие платёжных сущностей в модели MVP |
| **BR-07** Лояльность (2-я очередь) | `loyalty_status` и `total_spent` в Profile, расчёт на бэкенде |
