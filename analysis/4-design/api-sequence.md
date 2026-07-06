# Sequence-диаграмма API-взаимодействия

Описание ключевых сценариев взаимодействия мобильного клиента и бэкенда для приложения кулинарной студии.  
Документ является контрактом между мобильной разработкой и бэкендом.

> **Архитектурный принцип (NFR-02):** Клиент является «тонким». Он не выполняет бизнес-валидацию (проверка мест, дедлайны, лимиты проката). Все проверки происходят на сервере. Клиент только отправляет мутации и отображает результат.

---

## 1. Бронирование класса (Atomic Booking)

Критический сценарий. Гарантирует отсутствие двойных броней (**BR-01**) и корректный учёт проката (**BR-03**).

```mermaid
sequenceDiagram
    participant User as Клиент
    participant App as Mobile App
    participant API as Backend API
    participant DB as Database

    User->>App: Нажать "Подтвердить бронь" (SCR-03)
    Note over App: Генерация Idempotency-Key (NFR-18)
    App->>API: POST /api/v1/bookings<br/>X-Idempotency-Key: uuid-v4<br/>Body: {class_id, equipment_type, allergies}
    
    alt Успешное бронирование
        API->>DB: BEGIN TRANSACTION
        API->>DB: Проверка свободных мест (SELECT FOR UPDATE)
        API->>DB: Проверка лимита проката (если equipment_type='rental')
        DB-->>API: OK (Места и прокат доступны)
        API->>DB: INSERT booking (status='pending')
        API->>DB: DECREMENT available_spots / rental_stock
        API->>DB: COMMIT
        API-->>App: 201 Created {booking_id, status: 'pending'}
        App-->>User: Показать SCR-04 (Успех)
    else Места заняты (Race Condition)
        API->>DB: ROLLBACK
        API-->>App: 409 Conflict {message: "Места только что заняли"}
        App-->>User: Snackbar "Выберите другой слот"
    else Прокат недоступен
        API->>DB: ROLLBACK
        API-->>App: 400 Bad Request {message: "Нет свободных комплектов"}
        App-->>User: Ошибка в форме бронирования
    end
```

### Требования к реализации
- **Идемпотентность (NFR-18):** Заголовок `X-Idempotency-Key` обязателен. Сервер должен вернуть тот же ответ при повторном запросе с тем же ключом.
- **Атомарность (BR-01):** Проверка мест и создание брони должны быть в одной транзакции.
- **Тонкий клиент:** Приложение не проверяет `available_spots` перед отправкой — это делает только бэкенд.

---

## 2. Аутентификация и обновление токена

Безопасная сессия согласно **NFR-22** (JWT + Refresh Token) и **NFR-21** (Keychain/Keystore).

```mermaid
sequenceDiagram
    participant App as Mobile App
    participant Auth as Auth Service
    participant API as Protected API

    Note over App: Cold Start / Запрос данных
    App->>Auth: POST /api/v1/auth/login<br/>{phone, password}
    Auth-->>App: 200 OK {access_token, refresh_token}
    Note over App: Сохранение в Keychain/Keystore (NFR-21)
    
    App->>API: GET /api/v1/slots<br/>Authorization: Bearer <access_token>
    
    alt Access Token истек (401)
        API-->>App: 401 Unauthorized
        App->>Auth: POST /api/v1/auth/refresh<br/>{refresh_token}
        Auth-->>App: 200 OK {new_access_token, new_refresh_token}
        Note over App: Обновление токенов в хранилище
        App->>API: Retry GET /api/v1/slots<br/>Authorization: Bearer <new_access_token>
        API-->>App: 200 OK {slots_data}
    else Refresh Token истек
        Auth-->>App: 401 Unauthorized
        Note over App: Очистка хранилища, редирект на SCR-13
    end
```

### Требования к реализации
- **Хранение (NFR-21):** Токены хранятся ТОЛЬКО в Keychain (iOS) / Keystore (Android). Никаких UserDefaults/SharedPreferences.
- **Логирование (NFR-23):** Запрещено логировать содержимое токенов и паролей.
- **Время жизни:** Access token — 15 минут, Refresh token — 30 дней.

---

## 3. Отмена бронирования (Deadline Check)

Проверка правила **T-3 часа** (**BR-02**, **FR-08**) выполняется строго на бэкенде.

```mermaid
sequenceDiagram
    participant User as Клиент
    participant App as Mobile App
    participant API as Backend API

    User->>App: Нажать "Отменить" (SCR-05/06)
    App->>API: DELETE /api/v1/bookings/{id}
    
    alt Успешная отмена (>= 3ч до начала)
        API-->>App: 200 OK {status: 'cancelled_by_client'}
        App-->>User: Обновить список, Haptic Success
    else Нарушение дедлайна (< 3ч)
        API-->>App: 403 Forbidden {message: "Отмена возможна только через админа"}
        App-->>User: Показать кнопку "Связаться с поддержкой"
    else Бронь уже отменена/завершена
        API-->>App: 400 Bad Request {message: "Некорректный статус для отмены"}
        App-->>User: Обновить данные экрана
    end
```

### Требования к реализации
- **Дедлайн (BR-02):** Клиент НЕ проверяет время локально. Решение принимает только сервер.
- **Статусы:** Отмена доступна для `pending` и `confirmed`. Для `completed` и `cancelled_studio` — запрещена.

---

## 4. Оценка класса (Two-Level Rating)

Реализация **BR-05** (раздельные оценки Шефа и Класса). Защита от повторной оценки.

```mermaid
sequenceDiagram
    participant User as Клиент
    participant App as Mobile App
    participant API as Backend API

    User->>App: Отправить оценку (SCR-07)
    App->>API: POST /api/v1/bookings/{id}/rating<br/>{chef_score: 5, class_score: 4, comment: "..."}
    
    alt Успех
        API-->>App: 201 Created
        Note over API: Асинхронный пересчет рейтинга шефа
        App-->>User: "Спасибо за отзыв", блокировка кнопки
    else Повторная оценка
        API-->>App: 409 Conflict {message: "Оценка уже оставлена"}
        App-->>User: Показать read-only состояние
    else Класс ещё не завершился
        API-->>App: 403 Forbidden {message: "Оценка доступна после завершения"}
        App-->>User: Скрыть кнопку оценки
    end
```

### Требования к реализации
- **Две оценки (BR-05):** `chef_score` влияет на рейтинг шефа, `class_score` — только для аналитики.
- **Уникальность:** Одна оценка на одну бронь (UNIQUE constraint на `booking_id`).

---

## 5. Загрузка списка слотов (с кэшированием)

Реализация **NFR-03** (≤2 сек) и **NFR-04** (кэширование).

```mermaid
sequenceDiagram
    participant User as Клиент
    participant App as Mobile App
    participant Cache as Local Cache
    participant API as Backend API

    User->>App: Открыть главный экран (SCR-01)
    
    alt Кэш актуален (< TTL)
        App->>Cache: GET slots_cache
        Cache-->>App: Cached slots data
        App-->>User: Мгновенное отображение (из кэша)
        Note over App: Фоновое обновление (stale-while-revalidate)
        App->>API: GET /api/v1/slots?from=today&days=7
        API-->>App: 200 OK {fresh_slots}
        App->>Cache: UPDATE slots_cache
        App-->>User: Плавное обновление списка
    else Кэш отсутствует или устарел
        App-->>User: Skeleton loader
        App->>API: GET /api/v1/slots?from=today&days=7
        API-->>App: 200 OK {slots}
        App->>Cache: SAVE slots_cache
        App-->>User: Отображение списка
    else Ошибка сети + есть кэш
        App->>API: GET /api/v1/slots (timeout/error)
        App->>Cache: GET slots_cache
        Cache-->>App: Stale cached data
        App-->>User: Показать кэшированные данные + banner "Нет соединения"
    else Ошибка сети + нет кэша
        App->>API: GET /api/v1/slots (timeout/error)
        App-->>User: Empty state "Не удалось загрузить" + кнопка "Повторить"
    end
```

### Требования к реализации
- **Кэширование (NFR-04):** Статичные данные (меню, фото, детали класса) кэшируются на клиенте.
- **Graceful degradation (NFR-14):** При слабом интернете — упрощённые анимации, отложенная загрузка изображений.
- **TTL кэша:** 1 час для слотов, 24 часа для деталей класса.

---

## Глобальная обработка ошибок (NFR-05, NFR-32)

| HTTP-статус | Действие клиента | Сообщение пользователю |
|-------------|------------------|------------------------|
| **401** | Тихий refresh токена; при неудаче — выход на SCR-13 | — |
| **403** | Бизнес-ограничение (дедлайн, права доступа) | Понятное сообщение из API (`message`) |
| **409** | Конфликт данных (места заняты, повторная оценка) | Предложение обновить данные / выбрать другое |
| **422** | Ошибка валидации входных данных | Подсветка конкретных полей формы |
| **5xx** | Общая ошибка сервера | Кнопка «Повторить» с exponential backoff (**NFR-17**) |
| **Network Error** | Нет соединения | Snackbar «Нет интернета» + использование кэша для чтения (**NFR-04**) |
| **Timeout (>3с)** | Превышено время ожидания | Skeleton loader → сообщение об ошибке + «Повторить» |

### Retry-политика (NFR-17)
- Применяется только для **GET**-запросов и **5xx** ошибок
- Экспоненциальный backoff: 1с → 2с → 4с → 8с (максимум 3 попытки)
- Не применяется для POST/PUT/DELETE (кроме бронирования с `X-Idempotency-Key`)
- При наличии кэша — показываем кэшированные данные сразу, retry происходит в фоне

---

## Требования к безопасности API

| Требование | Источник | Реализация |
|------------|----------|------------|
| HTTPS + Certificate Pinning | NFR-20 | Все запросы только по TLS 1.2+, pinning сертификата сервера |
| Хранение токенов | NFR-21 | Keychain (iOS) / Keystore (Android), никогда не в открытом виде |
| JWT + Refresh | NFR-22 | Access token: 15 мин, Refresh token: 30 дней |
| Запрет логирования | NFR-23 | Не логировать токены, пароли, аллергии, PII |
| Идемпотентность бронирования | NFR-18 | Заголовок `X-Idempotency-Key` (UUID v4) для POST /bookings |
| Аналитика на бэкенде | NFR-08 | Приложение только передаёт события, метрики считаются на сервере |

---

## Связь с бизнес-правилами

| Бизнес-правило | Как обеспечивается в API |
|----------------|--------------------------|
| **BR-01** Атомарная проверка мест | Транзакция SELECT FOR UPDATE + INSERT в одном запросе |
| **BR-02** Дедлайн отмены T-3ч | Проверка времени на сервере при DELETE /bookings/{id} |
| **BR-03** Лимит проката | Проверка rental_stock в транзакции бронирования |
| **BR-04** Запрет повторной записи | Статус `cancelled_studio` блокирует POST /bookings для этого class_id |
| **BR-05** Двухуровневая оценка | Раздельные поля chef_score и class_score в POST /ratings |
| **BR-06** Нет онлайн-оплаты | Отсутствие платёжных эндпоинтов в MVP |
| **BR-07** Лояльность (2-я очередь) | Расчёт статуса и скидок на бэкенде, клиент получает готовые значения |
