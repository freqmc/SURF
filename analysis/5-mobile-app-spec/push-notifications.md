# Push Notifications Specification

Спецификация системы Push-уведомлений мобильного приложения кулинарной студии.  
Определяет триггеры отправки, структуру payload, deep link маршруты и поведение клиента при получении уведомлений.

> **Интеграция (NFR-33):**
> - **iOS:** Apple Push Notification service (APNs)
> - **Android:** Firebase Cloud Messaging (FCM)
> - **Backend:** Отправка через единый сервис уведомлений, абстрагирующий различия платформ

---

## 1. Карта Push-событий

### 1.1. MVP (Must Have)

| ID | Событие | Триггер (Backend) | Получатель | Deep Link | Приоритет | Источник |
|----|---------|-------------------|------------|-----------|-----------|----------|
| PUSH-01 | Подтверждение брони | Админ подтвердил бронь → статус `confirmed` | Клиент-владелец брони | `app://bookings/{booking_id}` | High | FR-12, US-05, UC-09 |
| PUSH-02 | Отмена студией | Админ отменил класс → статус `cancelled_studio` | Все клиенты с бронями на этот класс | `app://bookings/{booking_id}` | High | FR-12, US-07, UC-04 |
| PUSH-03 | Изменение времени/места | Админ изменил `start_time` или адрес класса | Все клиенты с подтверждёнными бронями на этот класс | `app://bookings/{booking_id}` | High | FR-12, US-05, UC-09 |

### 1.2. Вторая очередь (Should/Could Have)

| ID | Событие | Триггер (Backend) | Получатель | Deep Link | Приоритет | Источник |
|----|---------|-------------------|------------|-----------|-----------|----------|
| PUSH-04 | Напоминание за 1 час до класса | Cron: `start_time - 1h` для подтверждённых броней | Клиент-владелец брони | `app://bookings/{booking_id}` | Normal | FR-18, US-19 |
| PUSH-05 | Напоминание об оценке | Cron: `end_time + 1h` для завершённых броней без оценки | Клиент-владелец брони | `app://bookings/{booking_id}/rate` | Low | FR-18, US-20 |
| PUSH-06 | Поздравление с Днём рождения | Cron: `birth_date - N дней` (N=7 по умолчанию) | Клиент с заполненной датой рождения | `app://gift` | Normal | FR-16, US-17 |
| PUSH-07 | Повышение статуса лояльности | Расчёт `total_spent` превысил порог | Клиент | `app://profile` | Low | US-15 |

---

## 2. Структура Payload

### 2.1. Unified Payload Format

Все Push-уведомления используют единую структуру data-payload для консистентной обработки на клиенте:

```json
{
  "notification": {
    "title": "Ваша бронь подтверждена! ✅",
    "body": "Мастер-класс «Итальянская паста» 10 июля в 19:00 подтверждён. Ждём вас!",
    "sound": "default"
  },
  "data": {
    "event_type": "booking_confirmed",
    "booking_id": "uuid-v4",
    "class_id": "uuid-v4",
    "deep_link": "app://bookings/uuid-v4",
    "priority": "high",
    "timestamp": "2026-07-06T14:30:00Z"
  }
}
```

### 2.2. Поля data-payload

| Поле | Тип | Обязательное | Описание |
|------|-----|-------------|----------|
| `event_type` | string | ✅ | Тип события для аналитики и специальной обработки |
| `booking_id` | uuid | ⚠️ | ID брони (для всех событий, связанных с бронью) |
| `class_id` | uuid | ⚠️ | ID класса (для событий изменения/отмены класса) |
| `deep_link` | string | ✅ | Маршрут для навигации при клике на Push |
| `priority` | enum | ✅ | `high` / `normal` / `low` — влияет на доставку |
| `timestamp` | ISO 8601 | ✅ | Время создания уведомления на сервере |
| `localized_key` | string | ❌ | Ключ локализации (если заголовок/текст формируется на клиенте) |
| `localized_args` | array | ❌ | Аргументы для подстановки в локализованный текст |

### 2.3. Локализация Push

**Стратегия:** Заголовок и тело формируются на бэкенде на языке пользователя (`profile.preferred_language`). Клиент отображает полученный текст как есть.

| event_type | RU title | RU body | EN title | EN body |
|------------|----------|---------|----------|---------|
| `booking_confirmed` | Ваша бронь подтверждена! ✅ | Мастер-класс «{class_title}» {date} в {time} подтверждён. Ждём вас! | Booking confirmed! ✅ | Your "{class_title}" class on {date} at {time} is confirmed. See you there! |
| `class_cancelled_studio` | Класс отменён ⚠️ | Мастер-класс «{class_title}» {date} отменён. Причина: {reason} | Class cancelled ⚠️ | "{class_title}" on {date} has been cancelled. Reason: {reason} |
| `class_changed` | Изменение в записи 📋 | Мастер-класс «{class_title}» перенесён на {new_date} в {new_time} | Schedule change 📋 | "{class_title}" has been rescheduled to {new_date} at {new_time} |
| `reminder_1h` | Класс через 1 час! 🔔 | Не забудьте: «{class_title}» начинается в {time}. Адрес: {address} | Class in 1 hour! 🔔 | Reminder: "{class_title}" starts at {time}. Address: {address} |
| `rate_reminder` | Как вам класс? ⭐ | Расскажите о впечатлениях от «{class_title}» — это займёт 30 секунд | How was your class? ⭐ | Share your experience of "{class_title}" — it takes 30 seconds |
| `birthday_gift` | С Днём рождения! 🎂 | {name}, примите подарок от студии — скидка 20% на любой класс! | Happy Birthday! 🎂 | {name}, accept a gift from us — 20% off any class! |
| `loyalty_upgraded` | Новый статус! 🏆 | Поздравляем! Вы достигли статуса «{status}». Новые привилегии ждут! | New status! 🏆 | Congratulations! You've reached "{status}" status. New perks await! |

---

## 3. Поведение клиента

### 3.1. Жизненный цикл Push-токена

```mermaid
sequenceDiagram
    participant App as Mobile App
    participant OS as iOS/Android
    participant Backend as Push Service

    Note over App: Первый запуск / После обновления
    App->>OS: Запрос разрешения на Push (UC-09 шаг 1)
    
    alt Разрешение получено
        OS-->>App: APNs/FCM Token
        App->>Backend: POST /api/v1/push-tokens<br/>{token, platform, app_version}
        Backend-->>App: 200 OK
        Note over App: Сохранить token hash локально
    else Разрешение отклонено
        OS-->>App: Denied
        Note over App: Показать предупреждение (UC-09 A1)<br/>Функционал доступен без Push
    end
    
    Note over App: При каждом запуске
    App->>OS: Получить текущий token
    alt Token изменился
        App->>Backend: PUT /api/v1/push-tokens/{id}<br/>{new_token}
    end
    
    Note over App: При логауте
    App->>Backend: DELETE /api/v1/push-tokens/{id}
    Note over App: Очистить локальный token
```

### 3.2. Обработка получения Push

| Состояние приложения | Поведение |
|---------------------|-----------|
| **Foreground (на экране)** | Показать in-app banner сверху (не системный Push). Banner кликабелен → deep link. Звук и вибрация по настройкам. |
| **Background (свёрнуто)** | Системное уведомление в шторке/центре уведомлений. Звук и вибрация по настройкам ОС. |
| **Terminated (закрыто)** | Системное уведомление. При клике → холодный старт → парсинг deep link → навигация после авторизации. |

### 3.3. Обработка клика на Push (Deep Link Navigation)

```
Пользователь кликает на Push
  │
  ├── Приложение запущено (foreground/background)
  │     └── Парсинг deep_link из payload.data
  │           ├── Валидный маршрут → Навигация к экрану
  │           ├── Невалидный маршрут → SCR-01 (fallback) + snackbar
  │           └── Требуется авторизация → SCR-13 → после входа → deep link
  │
  └── Приложение закрыто (terminated)
        └── Холодный старт
              ├── Инициализация DI, DB, Auth
              ├── Проверка токена авторизации
              │     ├── Токен валиден → Парсинг deep link → Навигация
              │     └── Токен невалиден → SCR-13 → после входа → deep link
              └── Таймаут навигации: 5 сек (если дольше → SCR-01)
```

### 3.4. In-App Banner (Foreground)

Для уведомлений, полученных когда приложение активно:

| Параметр | Значение |
|----------|---------|
| Позиция | Верх экрана, под safe area |
| Высота | 64 pt |
| Анимация появления | Slide down + fade in (250 ms) |
| Автозакрытие | Через 5 секунд |
| Жест закрытия | Свайп вверх |
| Тап | Навигация по deep link + закрытие banner |
| Haptic | Impact .light при появлении |
| Стиль | Белый фон, тень, акцентная полоска слева (цвет по priority) |

---

## 4. Разрешение на Push (UC-09)

### 4.1. Стратегия запроса

Не запрашивать разрешение сразу при первом запуске. Использовать **contextual prompt**:

| Момент | Обоснование |
|--------|-------------|
| ❌ Первый запуск | Пользователь ещё не понимает ценность |
| ✅ После успешного бронирования (SCR-04) | Пользователь заинтересован в подтверждении |
| ✅ В настройках (SCR-12) | Пользователь сам инициирует управление |

### 4.2. Pre-permission Screen (опционально, 2-я очередь)

Перед системным диалогом показать собственный экран с объяснением ценности:
- «Получайте подтверждения броней мгновенно»
- «Узнавайте первыми об отменах и изменениях»
- «Не пропустите напоминания о классах»
- Кнопка «Включить уведомления» → системный диалог
- Кнопка «Позже» → отложить запрос

### 4.3. При отказе от разрешений

- Функционал приложения **полностью доступен** без Push
- В профиле/настройках показать предупреждение: «Уведомления отключены. Вы можете пропустить важные обновления о ваших записях.»
- Кнопка «Включить в настройках» → открытие настроек ОС
- Не показывать предупреждение повторно чаще раза в 30 дней

---

## 5. Управление подписками (SCR-12)

| Переключатель | Влияние на backend | Влияние на client |
|---------------|--------------------|--------------------|
| **Push-уведомления** (master switch) | Удаление/регистрация токена на сервере | Блокировка всех Push-событий |
| **Напоминания о классах** | Unsubscribe от топика `reminders` | Фильтрация PUSH-04, PUSH-05 на клиенте |
| **Email-дайджест** | Обновление флага `email_digest_enabled` | Не влияет на Push |

> ⚠️ **Master switch OFF:** При выключении главного тоггла → DELETE /api/v1/push-tokens/{id}. При включении → повторная регистрация токена.

---

## 6. Безопасность и приватность

| Требование | Реализация |
|------------|-----------|
| **NFR-21 (PII)** | Push-payload не содержит аллергий, полных имён, телефонов. Только ID и публичные данные класса |
| **NFR-23 (Логирование)** | Запрещено логировать содержимое Push-payload с PII. Логировать только `event_type` и `booking_id` |
| **NFR-20 (HTTPS)** | Регистрация/удаление токенов только по HTTPS с certificate pinning |
| **Token storage** | Хранить хеш токена локально, не сам токен в plaintext UserDefaults |
| **Rate limiting** | Максимум 10 Push/час на пользователя (защита от спама) |
| **Idempotency** | Backend дедуплицирует Push по `(user_id, event_type, entity_id, timestamp)` |

---

## 7. Аналитика Push-уведомлений (NFR-08)

| Событие | Параметры | Цель |
|---------|-----------|------|
| `push_permission_requested` | result: granted/denied | Конверсия разрешения |
| `push_received` | event_type, priority, app_state | Доставка уведомлений |
| `push_clicked` | event_type, deep_link, app_state | Engagement rate |
| `push_dismissed` | event_type | Пользователь проигнорировал |
| `push_settings_changed` | setting_name, new_value | Управление подписками |
| `push_token_registered` | platform, app_version | Активная база устройств |
| `push_token_deleted` | reason: logout/manual/uninstall | Churn токенов |

**Целевые метрики:**
- Push permission grant rate > 60%
- Push click-through rate > 25% для транзакционных (PUSH-01/02/03)
- Push unsubscribe rate < 5%/месяц

---

## 8. Обработка ошибок

| Сценарий | Действие клиента | Сообщение пользователю |
|----------|-----------------|------------------------|
| Ошибка регистрации токена | Retry с exponential backoff (3 попытки) | Нет (прозрачно) |
| Push не доставлен (ошибка FCM/APNs) | Backend логирует, клиент узнаёт при следующем открытии | Нет |
| Deep link невалидный | Fallback на SCR-01 | Snackbar «Ссылка не найдена» |
| Deep link требует авторизации | Редирект на SCR-13 → после входа → deep link | Нет |
| Master switch ON, но ОС заблокировала | Детекция через `UNUserNotificationCenter.getNotificationSettings` | Предупреждение в настройках |
| Дубликат Push (получен дважды) | Дедупликация по `event_type + entity_id + timestamp` на клиенте | Нет |

---

## 9. Платформенные особенности

| Аспект | iOS (APNs) | Android (FCM) |
|--------|-----------|---------------|
| **Запрос разрешения** | `UNUserNotificationCenter.requestAuthorization` | Автоматически (Android 13+ runtime permission) |
| **Token API** | `UIApplication.shared.registerForRemoteNotifications` | `FirebaseMessaging.getInstance().token` |
| **Foreground обработка** | `userNotificationCenter(_:willPresent:)` | `onMessageReceived` в MessagingService |
| **Background обработка** | `userNotificationCenter(_:didReceive:)` | `onMessageReceived` (data message) |
| **Каналы уведомлений** | Категории (UNNotificationCategory) | Notification Channels (Android 8+) |
| **Звук** | `default` или кастомный .caf/.aiff | `default` или кастомный .mp3/.wav |
| **Badge** | `content-available: 1` + badge count | Не поддерживается нативно (лаунчер-зависимо) |
| **Silent Push** | `content-available: 1`, без notification block | Data-only message, priority high |
| **Max payload size** | 4 KB | 4 KB (data), 2 KB (notification) |
| **Token refresh** | `didRegisterForRemoteNotificationsWithDeviceToken` | `onNewToken` callback |

---

## 10. Чек-лист QA для Push-уведомлений

- [ ] Push доставляется в foreground, background и terminated состояниях
- [ ] Клик на Push открывает корректный экран по deep link
- [ ] Клик на Push при закрытом приложении → холодный старт → навигация
- [ ] In-app banner показывается в foreground и автозакрывается через 5 сек
- [ ] Запрос разрешения показывается контекстно (после брони), не при первом запуске
- [ ] При отказе от Push — функционал работает, показано предупреждение
- [ ] Master switch в настройках корректно регистрирует/удаляет токен
- [ ] Напоминания не приходят для отменённых/завершённых броней
- [ ] Оценка-напоминание не приходит, если оценка уже оставлена
- [ ] Payload не содержит PII (аллергии, телефон, email)
- [ ] Дубликаты Push дедуплицируются на клиенте
- [ ] Аналитические события отправляются корректно
- [ ] Локализация Push соответствует `preferred_language` пользователя
- [ ] Haptic feedback работает при получении in-app banner

---

## 11. Связь с другими документами

| Документ | Что берём оттуда |
|----------|-----------------|
| `navigation-map.md` | Deep link маршруты для каждого Push-события |
| `screens-catalog.md` | Целевые экраны для навигации из Push |
| `offline-and-cache.md` | Синхронизация статусов при получении Push в offline |
| `error-handling-ui.md` | UI для ошибок доставки и навигации |
| `gestures-and-animations.md` | Анимация in-app banner, haptic feedback |
| `ui-kit-tokens.md` | Цвета и типографика in-app banner |
| `api-sequence.md` | Эндпоинты регистрации/удаления токенов |
| `data-model.md` | NotificationToken entity, profile.push_enabled |
| `nonfunctional_requirements.md` | NFR-33, NFR-21, NFR-23, NFR-08 |
