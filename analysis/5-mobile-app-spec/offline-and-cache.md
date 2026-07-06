# Offline & Cache Strategy

Спецификация стратегии кэширования и offline-режима мобильного приложения.  
Обеспечивает мгновенную загрузку контента (**NFR-03**, **NFR-10**), работу при отсутствии сети (**NFR-19**) и плавную деградацию интерфейса (**NFR-14**).

> **Архитектурный принцип:** Приложение всегда показывает данные из локального кэша *мгновенно*, а затем обновляет их в фоне (Stale-While-Revalidate). Пользователь никогда не видит пустой экран или спиннер при наличии закэшированных данных.

---

## 1. Уровни кэширования

| Уровень | Технология | TTL | Назначение | Очистка |
|---------|-----------|-----|------------|---------|
| **Memory Cache** | In-memory (LruCache / NSCache) | Время жизни сессии | Горячие данные: текущий список слотов, детали открытого класса | При выходе из приложения / OOM |
| **Disk Cache** | SQLite / Realm / Room | 24 часа – 7 дней | Холодные данные: история записей, профиль, FAQ, изображения | По TTL / вручную / при логауте |
| **HTTP Cache** | OkHttp Cache / URLSessionCache | Согласно `Cache-Control` | Статичные ассеты, API-ответы с ETag | Автоматически по заголовкам |
| **Image Cache** | SDWebImage / Coil / Glide | 7 дней | Фото блюд, аватары шефов, галереи | LRU по размеру диска (max 100 MB) |

---

## 2. Политика кэширования по типам данных

### 2.1. Чтение (GET-запросы)

| Данные | Endpoint | Стратегия | TTL Disk | Memory | Примечание |
|--------|----------|-----------|----------|--------|------------|
| Список слотов | `GET /api/v1/slots` | Stale-While-Revalidate | 1 час | ✅ | Критичный путь (NFR-03 ≤2с). Показываем кэш сразу, обновляем в фоне |
| Детали класса | `GET /api/v1/slots/{id}` | Stale-While-Revalidate | 24 часа | ✅ | NFR-10 ≤1.5с. Фото загружаются лениво |
| Мои записи | `GET /api/v1/bookings/my` | Stale-While-Revalidate | 1 час | ✅ | Активные брони обновляются чаще |
| Профиль | `GET /api/v1/profile` | Cache-First | 24 часа | ✅ | Редко меняется. Обновлять после PATCH |
| FAQ | `GET /api/v1/faq` | Cache-First | 7 дней | ❌ | Статичный контент. Обновление по pull-to-refresh |
| Настройки | Local only | — | ∞ | ✅ | Хранятся только локально (UserDefaults/MMKV) |
| Изображения | CDN URLs | LRU Disk Cache | 7 дней | ✅ | Max 100 MB. WebP/AVIF формат (NFR-13) |

### 2.2. Запись (POST/PUT/PATCH/DELETE)

| Операция | Стратегия | Offline-поведение | Синхронизация |
|----------|-----------|-------------------|---------------|
| Бронирование | **Network-Only** | ❌ Заблокировано. Snackbar «Бронирование доступно только онлайн» | — |
| Отмена брони | **Network-Only** | ❌ Заблокировано. Snackbar + кнопка «Повторить» | — |
| Оценка | **Network-Only** | ❌ Заблокировано. Сохранять черновик локально (2-я очередь) | — |
| Редактирование профиля | **Network-First** | ⚠️ Optimistic UI: показать успех сразу, откатить при ошибке | Retry queue (2-я очередь) |
| Переключение языка | **Local-Only** | ✅ Работает полностью offline | — |
| Настройки уведомлений | **Network-First** | ⚠️ Optimistic UI + фоновая синхронизация | Retry queue (2-я очередь) |

> ⚠️ **MVP-ограничение:** В MVP все мутации (бронь, отмена, оценка) работают **только онлайн**. Offline-запись и очередь синхронизации реализуются во 2-й очереди (**NFR-19**).

---

## 3. Стратегия Stale-While-Revalidate (SWR)

Основная стратегия для всех GET-запросов чтения.

```mermaid
sequenceDiagram
    participant User as Клиент
    participant App as Mobile App
    participant Cache as Disk/Memory Cache
    participant API as Backend

    User->>App: Открыть экран (SCR-01/02/05)
    App->>Cache: Есть данные? TTL актуален?
    
    alt Кэш есть и актуален
        Cache-->>App: Cached data
        App-->>User: Мгновенное отображение (< 100ms)
        App->>API: Фоновый запрос (silent refresh)
        API-->>App: Fresh data
        App->>Cache: Обновить кэш
        App-->>User: Плавное обновление (diff animation)
    else Кэш есть, но устарел (stale)
        Cache-->>App: Stale data
        App-->>User: Показать устаревшие данные + banner «Данные могут быть неактуальны»
        App->>API: Фоновый запрос
        API-->>App: Fresh data
        App->>Cache: Обновить кэш
        App-->>User: Обновить контент, убрать banner
    else Кэша нет
        App-->>User: Skeleton loader
        App->>API: Запрос
        alt Успех
            API-->>App: Data
            App->>Cache: Сохранить
            App-->>User: Отобразить данные
        else Ошибка сети
            App-->>User: Empty state «Нет соединения» + «Повторить»
        end
    end
```

### Правила SWR
- **Stale threshold:** Данные считаются stale после истечения TTL, но остаются пригодными для показа
- **Background refresh:** Не блокирует UI, не показывает loading indicator
- **Diff update:** При получении свежих данных — анимировать только изменившиеся элементы (не полная перезагрузка списка)
- **Error in background:** Если фоновый запрос упал — оставить stale-данные, показать ненавязчивый snackbar «Не удалось обновить»

---

## 4. Offline-режим (NFR-19)

### 4.1. Что работает offline в MVP

| Функция | Доступность offline | Источник данных |
|---------|--------------------|----|
| Просмотр ранее загруженных слотов | ✅ | Disk cache (TTL 1ч) |
| Просмотр деталей ранее открытых классов | ✅ | Disk cache (TTL 24ч) |
| Просмотр «Мои записи» | ✅ | Disk cache (TTL 1ч) |
| Просмотр профиля | ✅ | Disk cache (TTL 24ч) |
| Просмотр FAQ | ✅ | Disk cache (TTL 7д) |
| Переключение языка | ✅ | Локальные строковые ресурсы |
| Настройки (локальные) | ✅ | UserDefaults / MMKV |
| Бронирование | ❌ | Требует сети |
| Отмена / Оценка | ❌ | Требует сети |
| Push-уведомления | ❌ | Требует сети |

### 4.2. Индикация offline-статуса

| Состояние | UI-индикатор | Поведение |
|-----------|-------------|-----------|
| **Online** | Нет индикатора | Нормальная работа |
| **Offline + кэш актуален** | Нет индикатора | Работа как обычно, пользователь не замечает разницы |
| **Offline + кэш stale** | Banner сверху: «Нет соединения. Показаны сохранённые данные» (жёлтый фон) | Данные доступны, мутации заблокированы |
| **Offline + нет кэша** | Full-screen empty state: «Нет интернета» + иллюстрация + «Повторить» | Невозможно показать контент |
| **Переход Online → Offline** | Плавное появление banner (fade-in, 200ms) | Не прерывать текущее взаимодействие |
| **Переход Offline → Online** | Banner исчезает + автоматический silent refresh | Haptic success (лёгкий) |

### 4.3. Блокировка мутаций в offline

При попытке выполнить действие без сети:
1. Кнопка остаётся визуально активной (не disabled)
2. При тапе → Snackbar: «Это действие требует подключения к интернету»
3. Haptic error
4. Для бронирования (SCR-03): кнопка «Подтвердить» показывает inline-error вместо snackbar

---

## 5. Управление размером кэша (NFR-13, NFR-15)

| Ресурс | Лимит | Стратегия очистки |
|--------|-------|-------------------|
| **Image cache** | 100 MB | LRU. При превышении — удаление самых старых |
| **Disk DB cache** | 50 MB | По TTL + принудительная очистка при > 40 MB |
| **Memory cache** | 30 MB | LRU. Автоматическая очистка при memory warning |
| **HTTP response cache** | 20 MB | По `Cache-Control` + max-size |
| **Итого диск** | ≤ 170 MB | В рамках ограничения APK/IPA 50 MB (ассеты) + runtime cache |

### Мониторинг
- Логировать размер кэша при каждом запуске (analytics event `cache_size_reported`)
- При размере > 80% лимита — агрессивная очистка stale-записей
- Предоставить кнопку «Очистить кэш» в настройках (SCR-12) для ручного управления

---

## 6. Инвалидация кэша

### 6.1. Триггеры инвалидации

| Событие | Что инвалидируем | Способ |
|---------|-----------------|--------|
| Успешное бронирование | Список слотов, мои записи | Удалить из memory + disk cache |
| Успешная отмена | Мои записи, детали брони | Удалить из memory + disk cache |
| Успешная оценка | Мои записи | Удалить из memory cache |
| Редактирование профиля | Профиль | Удалить из memory + disk cache |
| Logout | ВСЁ | Полная очистка disk + memory + image cache |
| Push о подтверждении/отмене | Мои записи, детали брони | Silent refresh + invalidate memory |
| Push об изменении класса | Детали класса, список слотов | Silent refresh + invalidate memory |
| Force refresh (pull-to-refresh) | Текущий экран | Игнорировать кэш, запросить fresh |

### 6.2. Версионирование кэша
- Каждая запись в кэше содержит `schema_version`
- При обновлении приложения с изменением модели данных → миграция или полная очистка кэша
- Версия хранится в `BuildConfig` / `Info.plist` и сравнивается при старте

---

## 7. Graceful Degradation (NFR-14)

Поведение при слабом интернете (3G/Edge, latency > 2s):

| Элемент | Normal (4G/WiFi) | Degraded (3G/Edge) |
|---------|------------------|---------------------|
| Изображения | Загрузка полного качества | Low-res placeholder → progressive loading |
| Анимации переходов | Spring + shared element | Упрощённый fade/crossfade |
| Skeleton loader | Shimmer animation | Статичный серый placeholder |
| Parallax / конфетти | Включены | Отключены |
| Фоновый refresh | Немедленно после показа кэша | Отложен на 3 сек после появления экрана |
| Таймаут запроса | 10 сек | 15 сек |
| Retry backoff | 1s → 2s → 4s | 2s → 4s → 8s |

### Детекция слабого интернета
```swift
// iOS: NWPathMonitor
let monitor = NWPathMonitor()
monitor.pathUpdateHandler = { path in
    let isExpensive = path.isExpensive // Cellular
    let isConstrained = path.isConstrained // Low Data Mode
    AppState.shared.isWeakNetwork = isExpensive || isConstrained
}
```
```kotlin
// Android: ConnectivityManager
val cm = context.getSystemService(ConnectivityManager::class.java)
val network = cm.activeNetwork
val caps = cm.getNetworkCapabilities(network)
val isWeak = caps?.hasTransport(TRANSPORT_CELLULAR) == true 
    && !caps.hasCapability(NET_CAPABILITY_NOT_METERED)
```

---

## 8. Безопасность кэша (NFR-21, NFR-23)

| Тип данных | Шифрование | Причина |
|------------|-----------|---------|
| Токены JWT | Keychain / Keystore | NFR-21, NFR-22 |
| Персональные данные (профиль) | AES-256 encrypted DB | NFR-21 |
| Аллергии | AES-256 encrypted DB | NFR-21 |
| Список слотов, детали класса | Без шифрования | Публичные данные |
| Мои записи (без PII) | Без шифрования | Содержат только class_id, status, dates |
| Изображения | Без шифрования | Публичный контент |

> ⚠️ **Запрещено:** Кэшировать ответы API, содержащие токены, пароли или незашифрованные PII, в HTTP-cache или plaintext DB (**NFR-23**).

---

## 9. Аналитика кэширования (NFR-08)

| Событие | Параметры | Цель |
|---------|-----------|------|
| `cache_hit` | endpoint, ttl_remaining, source (memory/disk) | % попаданий в кэш |
| `cache_miss` | endpoint, reason (expired/not_found) | Выявление проблемных эндпоинтов |
| `cache_stale_served` | endpoint, age_seconds | Как часто показываем устаревшие данные |
| `offline_mode_entered` | cached_data_available (bool) | % пользователей в offline |
| `cache_cleared` | trigger (logout/manual/migration/size_limit) | Контроль очистки |
| `background_refresh_failed` | endpoint, error_type | Проблемы фонового обновления |

**Целевые метрики:**
- Cache hit rate > 70% для SCR-01, SCR-02
- Stale serve rate < 15%
- Offline mode sessions < 5%

---

## 10. Рекомендуемый стек технологий

| Платформа | Кэш БД | Image Cache | Key-Value | Network | Encryption |
|-----------|--------|-------------|-----------|---------|------------|
| **iOS** | SwiftData / GRDB | SDWebImage / Kingfisher | UserDefaults + Keychain | Alamofire / URLSession | CryptoKit (AES-GCM) |
| **Android** | Room | Coil / Glide | DataStore + Keystore | Retrofit + OkHttp | EncryptedFile / Tink |
| **Cross-platform** | Drift / Isar | cached_network_image | shared_preferences + flutter_secure_storage | dio | encrypt / cryptography |

---

## 11. Чек-лист QA для кэширования

- [ ] При повторном открытии SCR-01 данные появляются мгновенно (< 100ms)
- [ ] При offline + наличии кэша — данные отображаются с banner
- [ ] При offline + отсутствии кэша — корректный empty state
- [ ] После успешной брони — список слотов и «Мои записи» обновляются
- [ ] После logout — весь кэш очищен, повторный вход не показывает старые данные
- [ ] При слабом интернете — изображения грузятся прогрессивно, анимации упрощены
- [ ] Размер image cache не превышает 100 MB
- [ ] PII-данные в кэше зашифрованы
- [ ] Токены НЕ хранятся в plaintext DB или HTTP-cache
- [ ] Pull-to-refresh игнорирует кэш и запрашивает fresh data
- [ ] Background refresh не блокирует UI и не показывает loading
- [ ] Аналитические события кэширования отправляются корректно

---

## 12. Связь с другими документами

| Документ | Что берём оттуда |
|----------|-----------------|
| `nonfunctional_requirements.md` | NFR-03, NFR-04, NFR-13, NFR-14, NFR-15, NFR-19, NFR-21, NFR-23 |
| `api-sequence.md` | Секция 5 «Загрузка списка слотов с кэшированием» |
| `data-model.md` | Какие поля DTO кэшируются, какие шифруются |
| `screens-catalog.md` | Какие экраны поддерживают offline |
| `gestures-and-animations.md` | Анимации skeleton loader, graceful degradation |
| `error-handling-ui.md` | UI для offline-состояний и ошибок кэша |
| `navigation-map.md` | Deep links в offline-режиме |
