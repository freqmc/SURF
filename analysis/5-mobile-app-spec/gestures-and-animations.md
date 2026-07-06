# Gestures & Animations Specification

Спецификация жестов, анимаций и тактильной обратной связи мобильного приложения.  
Обеспечивает «живой» отклик интерфейса, предсказуемость взаимодействий и доступность.

> **Ключевые принципы:**
> 1.  **Целесообразность:** Анимация несёт информацию (статус, переход, ошибка), а не просто украшает.
> 2.  **Производительность:** Все анимации на GPU (transform, opacity). Никаких layout-анимаций в main thread.
> 3.  **Доступность (NFR-24):** Поддержка `UIAccessibility.isReduceMotionEnabled` / `Settings.Global.ANIMATOR_DURATION_SCALE`. При включённом режиме «Уменьшение движения» все анимации заменяются на мгновенные fade/crossfade.
> 4.  **Graceful Degradation (NFR-14):** При слабом интернете (3G/Edge) отключаются parallax, конфетти и тяжёлые spring-анимации; остаются только функциональные transition'ы.

---

## 1. Haptic Feedback (NFR-30)

Тактильная обратная связь дублирует визуальную для подтверждения действий без необходимости смотреть на экран.

### 1.1. Карта тактильных событий

| Событие | iOS (UIFeedbackGenerator) | Android (VibrationEffect/HapticFeedbackConstants) | Когда срабатывает | Примечание |
| :--- | :--- | :--- | :--- | :--- |
| **Тап на Primary/Secondary кнопку** | Impact `.light` | `KEYBOARD_TAP` | On press down | Подтверждение регистрации касания |
| **Переключение таба** | Impact `.light` | `CONTEXT_CLICK` | On selection change | Переключение контекста |
| **Выбор сегмента (экипировка)** | Impact `.medium` | `CONTEXT_CLICK` | On value change | Более ощутимый, чем тап |
| **Выбор звезды (оценка)** | Impact `.light` | `TICK` | On star tap | Лёгкий tick для каждого значения |
| **Pull-to-refresh trigger** | Impact `.medium` | `LONG_PRESS` | При достижении порога обновления | Сигнал «можно отпускать» |
| **Snap Bottom Sheet** | Impact `.light` | `CONTEXT_CLICK` | При фиксации в detent | Ощущение магнитной привязки |
| **Успех (бронь, сохранение)** | Notification `.success` | `SUCCESS` | После получения 2xx от API | Позитивное подкрепление |
| **Ошибка (сеть, валидация)** | Notification `.error` | `ERROR` | При получении ошибки | Двойная вибрация или резкий удар |
| **Предупреждение (модалка выхода)** | Notification `.warning` | `WARNING` | При появлении destructive modal | Внимание перед опасным действием |
| **Копирование промокода** | Impact `.medium` | `CLIPBOARD_LABEL` | После записи в буфер | Подтверждение копирования |
| **Ограничение (disabled тап)** | — | `REJECT` (API 30+) | Тап по disabled-элементу | Только Android; iOS без фидбека |

### 1.2. Правила применения
-   **Не спамить:** Не более 1 haptic на одно действие пользователя.
-   **Только значимые события:** Не добавлять haptic на скролл, ховер, фокус инпута.
-   **Синхронизация с UI:** Haptic должен срабатывать *одновременно* с визуальным изменением, не до и не после.
-   **Отсутствие звука:** Haptic никогда не сопровождается системным звуком (звук — ответственность ОС).
-   **Проверка доступности:** Перед вызовом проверять, не отключены ли тактильные ощущения в настройках ОС.

---

## 2. Анимации переходов

### 2.1. Навигационные переходы

| Переход | Тип | Длительность | Кривая | Описание |
| :--- | :--- | :--- | :--- | :--- |
| **Push (Full Screen)** | Slide + Fade | 300 ms | Spring (damping 0.85) | Новый экран выезжает справа, старый уходит влево с затемнением |
| **Pop (Back)** | Slide + Fade | 250 ms | Ease-out | Обратный push, быстрее для ощущения отзывчивости |
| **Modal Bottom Sheet** | Slide Up | 300 ms | Spring (stiffness 300) | Выезд снизу с rubber-band при перетягивании |
| **Dismiss Bottom Sheet** | Slide Down | 250 ms | Ease-in | Ускоренное закрытие для быстрого возврата |
| **Tab Switch** | Crossfade | 200 ms | Ease-in-out | Мгновенная смена контента без направления |
| **Shared Element (фото класса)** | Morph + Move | 350 ms | Spring (damping 0.8) | Фото из карточки SCR-01 «перелетает» в hero SCR-02 |

### 2.2. Микроанимации компонентов

| Компонент | Действие | Анимация | Длительность |
| :--- | :--- | :--- | :--- |
| **Кнопка** | Press | Scale 1.0 → 0.96 → 1.0 | 100 ms |
| **Кнопка** | Loading | Spinner rotation + text fade-out | Infinite / 150 ms |
| **Toggle/Switch** | Value change | Thumb slide + color transition | 150 ms ease |
| **Звезда рейтинга** | Select | Scale 1.0 → 1.3 → 1.0 + fill color | 200 ms spring |
| **Аккордеон (FAQ)** | Expand/Collapse | Height animation + content fade | 250 ms ease-in-out |
| **Snackbar** | Appear | Slide up from bottom + fade in | 250 ms ease-out |
| **Snackbar** | Dismiss | Fade out + slide down | 200 ms ease-in |
| **Skeleton Loader** | Shimmer | Gradient sweep left→right | 1.5 s infinite linear |
| **Progress Bar** | Fill | Width transition | 500 ms ease-out |
| **Конфетти (успех/ДР)** | Particle burst | Gravity + rotation + fade | 1.5–2 s one-shot |

---

## 3. Жесты

### 3.1. Глобальные жесты

| Жест | Область | Действие | Конфликт-резолюция |
| :--- | :--- | :--- | :--- |
| **Swipe Right** | Левый край экрана (iOS) | Pop navigation stack | Нативный жест iOS, не перехватывать |
| **System Back** | Кнопка/жест назад (Android) | Pop / Dismiss sheet | Стандартное поведение |
| **Pull-to-Refresh** | Верхняя область списка | Обновление данных | Блокировать если список не в top position |
| **Long Press** | Карточка слота | Quick preview (peek) | Отличать от scroll через threshold 10pt |

### 3.2. Жесты Bottom Sheet

| Жест | Направление | Поведение | Snap Points |
| :--- | :--- | :--- | :--- |
| **Drag Handle** | Up/Down | Свободное перемещение между detents | Modal: [dismiss, full]. Persistent: [peek, full] |
| **Flick Down** | Быстрый свайп вниз | Закрытие / сворачивание | Velocity > 500 pt/s |
| **Flick Up** | Быстрый свайп вверх | Разворачивание | Velocity > 500 pt/s |
| **Tap Scrim** | — | Закрытие modal sheet | Только для modal type |
| **Scroll Content** | Up/Down | Скролл внутри sheet | Если sheet в full → скролл. Если в peek → expand |

### 3.3. Защита от случайных действий
-   **Bottom Sheet с данными (SCR-03, SCR-09):** При drag down с несохранёнными изменениями → показать модалку подтверждения вместо немедленного закрытия.
-   **Swipe Back с данными:** Аналогично — перехват pop и показ модалки.
-   **Double Tap Prevention:** Кнопки мутаций (бронь, отмена, оценка) переходят в disabled+loading сразу после первого тапа (NFR-18).

---

## 4. Skeleton Loaders (NFR-30)

Используются вместо спиннеров для создания ощущения скорости (NFR-03, NFR-10, NFR-11).

### 4.1. Правила отображения
-   **Показывать:** Если загрузка > 300 мс. Для < 300 мс skeleton не нужен (избегаем мерцания).
-   **Форма:** Точно повторяет структуру будущего контента (карточка = прямоугольник фото + линии текста).
-   **Анимация:** Shimmer gradient (#E0E0E0 → #F5F5F5 → #E0E0E0 для light mode).
-   **Замена:** Плавный crossfade (150 ms) при замене skeleton на реальный контент. Не резкая подмена.

### 4.2. Шаблоны skeleton

| Экран | Структура skeleton |
| :--- | :--- |
| SCR-01 (Слоты) | 3–4 карточки: rect 16:9 + 2 text lines + price line |
| SCR-02 (Детали) | Hero rect 16:9 + title line + info grid (6 rects) + description block |
| SCR-03 (Бронирование BS) | Mini-card rect + segment control rect + textarea rect + total line + button rect |
| SCR-05 (Мои записи) | 3–4 карточки: status badge rect + title + date + action button rect |
| SCR-08 (Профиль) | Avatar circle + name line + 3 data rows + allergies block |

---

## 5. Graceful Degradation (NFR-14)

Поведение анимаций при слабом соединении или low-end устройствах.

| Условие | Что отключаем | Что оставляем |
| :--- | :--- | :--- |
| **3G / Edge** | Parallax, конфетти, shared element morph, spring-анимации | Fade transitions, skeleton shimmer, haptic feedback |
| **Low RAM (< 2GB)** | Конфетти, parallax, blur-эффекты | Все базовые transitions |
| **Reduce Motion (OS setting)** | ВСЕ motion-анимации | Мгновенные crossfade / opacity transitions |
| **Battery Saver** | Parallax, конфетти, spring | Базовые ease transitions |

### Детекция условий
```swift
// iOS
let isWeakNetwork = NetworkMonitor.shared.currentStatus == .unsatisfactory
let isReduceMotion = UIAccessibility.isReduceMotionEnabled
let isLowEnd = ProcessInfo.processInfo.physicalMemory < 3_000_000_000
```
```kotlin
// Android
val isWeakNetwork = connectivityManager.isActiveNetworkMetered
val isReduceMotion = Settings.Global.getFloat(contentResolver, 
    Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
val isLowEnd = ActivityManager.MemoryInfo().apply { 
    getMemoryInfo(contentResolver) 
}.totalMem < 3_000_000_000L
```

---

## 6. Платформенные особенности

| Аспект | iOS | Android |
| :--- | :--- | :--- |
| **Spring-анимации** | `UIView.animate(withDuration:delay:usingSpringWithDamping:...)` | `SpringAnimation` / `Physics-based animation` |
| **Shared Element** | `matchGeometryEffect` (SwiftUI) / `HeroController` | `SharedElementTransition` (Material 3) |
| **Bottom Sheet Drag** | `UISheetPresentationController` (native rubber-band) | `BottomSheetBehavior` с `halfExpandedRatio` |
| **Haptic API** | `UIImpactFeedbackGenerator` / `UINotificationFeedbackGenerator` | `VibrationEffect.createOneShot` / `HapticFeedbackConstants` |
| **Reduce Motion** | `UIAccessibility.isReduceMotionEnabled` | `Settings.Global.ANIMATOR_DURATION_SCALE` |
| **Pull-to-Refresh** | `UIRefreshControl` (native) | `SwipeRefreshLayout` (Material) |
| **Swipe Back** | Native edge gesture (не кастомизировать) | Predictive back gesture (Android 14+) |

---

## 7. Чек-лист QA для анимаций

- [ ] Все анимации отключаются при Reduce Motion
- [ ] Haptic feedback срабатывает синхронно с визуалом
- [ ] Skeleton loader появляется только при задержке > 300 мс
- [ ] Нет jank/dropped frames (целевой FPS ≥ 55)
- [ ] Bottom sheet корректно обрабатывает drag + scroll конфликт
- [ ] Shared element transition не мерцает при возврате
- [ ] При слабом интернете тяжёлые анимации деградируют
- [ ] Double-tap protection работает на всех кнопках мутаций
- [ ] Модалка подтверждения появляется при swipe back с dirty form
- [ ] Конфетти не блокируют интерактивность экрана после завершения

---

## 8. Связь с другими документами

| Документ | Что берём оттуда |
|----------|-----------------|
| `ui-kit-tokens.md` | Цвета skeleton, длительности motion токенов |
| `navigation-map.md` | Типы переходов между экранами |
| `screens-catalog.md` | Какие экраны используют какие анимации |
| `nonfunctional_requirements.md` | NFR-14, NFR-24, NFR-30 как источник ограничений |
