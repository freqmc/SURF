# Platform Specifics (iOS vs Android)

Спецификация платформенных различий в реализации мобильного приложения.  
Определяет, где приложение следует нативным паттернам платформы, а где сохраняет единую кроссплатформенную логику. Обеспечивает баланс между консистентностью бренда и нативным UX.

> **Принцип:** Единая бизнес-логика и визуальный язык, но нативное поведение там, где пользователи ожидают привычных для ОС паттернов.  
> **Целевые платформы (NFR-01):** iOS 15+ / Android 8.0+ (API 26+)

---

## 1. Навигация

| Аспект | iOS | Android | Единое поведение |
|--------|-----|---------|-----------------|
| **Основная навигация** | `UITabBarController` (нижняя панель) | `BottomNavigationView` + `NavController` | 3 таба: Расписание, Мои записи, Профиль |
| **Возврат назад** | Свайп вправо от левого края (native) | Системная кнопка «Назад» / жест свайпа | Оба жеста поддерживаются |
| **Кнопка «Назад» в навбаре** | Присутствует (стрелка ← + текст предыдущего экрана) | Не используется (системная кнопка заменяет) | На iOS показывать, на Android скрывать |
| **Заголовок экрана** | По центру навбара | По левому краю тулбара | Текст одинаковый, позиция по гайдлайну |
| **Модальные экраны** | `.sheet` / `.fullScreenCover` | `DialogFragment` / отдельная Activity | SCR-13 (авторизация) — full screen modal на обеих |
| **Сохранение состояния табов** | Автоматическое (UIKit/SwiftUI) | `saveState = true` в NavOptions | При переключении таба — восстановление позиции скролла |
| **Deep Links** | Universal Links + URL Scheme (`culinarystudio://`) | App Links + Intent Filter | Единая схема маршрутов (см. navigation-map.md) |
| **Predictive Back** | Native swipe-back gesture | Android 14+ predictive back animation | Подготовить анимации перехода для обеих платформ |

### Платформенные исключения
- **iOS:** Кнопка «Назад» может содержать текст предыдущего экрана («Расписание»). Если текст длинный — сокращать до «Назад».
- **Android:** Не дублировать кнопку «Назад» в AppBar — это антипаттерн Material Design.

---

## 2. Bottom Sheet

| Аспект | iOS | Android |
|--------|-----|---------|
| **API** | `UISheetPresentationController` (iOS 15+) | `BottomSheetBehavior` / `BottomSheetDialogFragment` |
| **Detents (snap points)** | `.custom { context in context.maximumDetentValue * 0.92 }` | `setExpandedOffset()`, `halfExpandedRatio` |
| **Grabber (handle)** | `prefersGrabberVisible = true` (нативный) | Кастомный View 36×4 dp, центрированный сверху |
| **Scrim** | Автоматический через `largestUndimmedDetentIdentifier` | `scrimColor` + `isHideable` |
| **Drag-to-dismiss** | Нативный rubber-band эффект | `isDraggable = true` + сопротивление |
| **Клавиатура** | Автоматический подъём sheet | `WindowInsetsCompat` + `adjustResize` |
| **Safe Area** | Учитывается автоматически | Ручной учёт navigation bar / gesture area |
| **Haptic при snap** | `UIImpactFeedbackGenerator(.light)` | `HapticFeedbackConstants.CONTEXT_CLICK` |

### Unified Behavior
- Высота Modal BS: **92%** экрана на обеих платформах
- Высота Compact BS: **~40%** экрана (320 pt/dp)
- Persistent BS peek: **40%**, full: **92%**
- Закрытие свайпом вниз с несохранёнными данными → модалка подтверждения (обе платформы)

---

## 3. Жесты и обратная связь

| Аспект | iOS | Android |
|--------|-----|---------|
| **Pull-to-Refresh** | `UIRefreshControl` (нативный спиннер) | `SwipeRefreshLayout` (Material circular indicator) |
| **Haptic Engine** | Taptic Engine (`UIFeedbackGenerator`) | Vibrator API (`VibrationEffect`) |
| **Типы haptic** | Impact / Notification / Selection | KEYBOARD_TAP / CONTEXT_CLICK / SUCCESS / ERROR / TICK |
| **Long Press** | Context Menu / Peek & Pop (deprecated) | Long click listener + contextual menu |
| **Swipe Actions (список)** | `UISwipeActionsConfiguration` (Mail-style) | `ItemTouchHelper` (RecyclerView) |
| **Double Tap Prevention** | `.disabled` state + loading spinner | `isEnabled = false` + ProgressBar |
| **Text Selection** | Нативный лупа + контекстное меню | Нативный selection handles |
| **Overscroll** | Bounce effect | Glow effect (EdgeEffect) |

### Haptic Mapping Table

| Событие | iOS Generator | Android Constant |
|---------|--------------|------------------|
| Тап кнопки | `Impact(.light)` | `KEYBOARD_TAP` |
| Выбор сегмента | `Impact(.medium)` | `CONTEXT_CLICK` |
| Звезда рейтинга | `Impact(.light)` | `TICK` |
| Успех | `Notification(.success)` | `SUCCESS` |
| Ошибка | `Notification(.error)` | `ERROR` |
| Предупреждение | `Notification(.warning)` | `WARNING` |
| Snap BS | `Impact(.light)` | `CONTEXT_CLICK` |
| Pull-to-refresh | `Impact(.medium)` | `LONG_PRESS` |

---

## 4. Безопасность и хранение данных (NFR-21, NFR-22)

| Аспект | iOS | Android |
|--------|-----|---------|
| **Secure Storage (токены)** | Keychain Services (`kSecClassGenericPassword`) | EncryptedSharedPreferences / Keystore |
| **Биометрия** | LocalAuthentication (Face ID / Touch ID) | BiometricPrompt API |
| **Certificate Pinning** | URLSessionDelegate / Alamofire TrustEvaluator | OkHttp CertificatePinner |
| **JWT Refresh** | Silent refresh в background task | WorkManager / Coroutine + Authenticator |
| **App Transport Security** | ATS enabled by default (HTTPS only) | Network Security Config (`cleartextTrafficPermitted=false`) |
| **Clipboard** | UIPasteboard (автоочистка через 60 сек на iOS 16+) | ClipboardManager (ручная очистка после копирования промокода) |
| **Screenshot Protection** | `UITextField.isSecureTextEntry` для чувствительных полей | `FLAG_SECURE` для экранов с PII (опционально) |
| **Логирование (NFR-23)** | os_log с redaction | Timber + custom Tree с фильтрацией PII |

### Библиотеки
| Задача | iOS | Android |
|--------|-----|---------|
| Keychain/Keystore | swift-keychain-access | androidx.security:security-crypto |
| Networking + Pinning | Alamofire / Moya | Retrofit + OkHttp |
| JWT Decode | jwt-decode | io.jsonwebtoken:jjwt |
| Biometrics | LocalAuthentication | androidx.biometric |

---

## 5. Push-уведомления (NFR-33)

| Аспект | iOS (APNs) | Android (FCM) |
|--------|-----------|---------------|
| **Запрос разрешения** | Runtime prompt (`UNUserNotificationCenter.requestAuthorization`) | Runtime prompt только на Android 13+ (POST_NOTIFICATIONS) |
| **Token Registration** | `didRegisterForRemoteNotificationsWithDeviceToken` | `FirebaseMessaging.getInstance().token` |
| **Foreground обработка** | `willPresent` delegate → in-app banner | `onMessageReceived` → in-app banner |
| **Background/Terminated** | `didReceive` delegate → deep link | `onMessageReceived` (data message) → deep link |
| **Silent Push** | `content-available: 1` | Data-only message, priority high |
| **Badge** | Поддерживается нативно | Не поддерживается (зависит от лаунчера) |
| **Notification Channels** | Категории (`UNNotificationCategory`) | Channels (Android 8+, обязательны) |
| **Token Refresh** | `didRegisterForRemoteNotifications` | `onNewToken` callback |
| **Max Payload** | 4 KB | 4 KB (data), 2 KB (notification) |

### Unified Client Behavior
- In-app banner: одинаковый дизайн на обеих платформах (верх экрана, slide-down, автозакрытие 5 сек)
- Deep link парсинг: единый роутер, абстрагирующий платформу
- Token sync: единый API `/api/v1/push-tokens` с полем `platform: "ios" | "android"`

---

## 6. UI-компоненты

| Компонент | iOS | Android | Unified Spec |
|-----------|-----|---------|-------------|
| **Кнопка Primary** | UIButton / Button (SwiftUI) | MaterialButton (Filled) | Высота 56 pt/dp, radius 12, accent bg |
| **Кнопка Secondary** | UIButton (.plain) | MaterialButton (Outlined) | Height 56, accent border + text |
| **Toggle/Switch** | UISwitch | SwitchMaterial | Accent color when ON |
| **Segmented Control** | UISegmentedControl | SegmentedButton (Material 3) | Min touch target 44/48 |
| **Text Field** | UITextField / TextField | OutlinedTextField (Material) | Height 56, radius 12, error state |
| **Snackbar** | Custom view / third-party | Snackbar (Material) | Dark bg, white text, action button |
| **Skeleton Loader** | ShimmerView / SkeletonView | ShimmerFrameLayout / Placeholder | Identical shimmer animation |
| **Rating Stars** | Custom HStack | RatingBar (custom style) | Each star ≥ 44/48 touch target |
| **Accordion (FAQ)** | DisclosureGroup / custom | ExpandableTextView / custom | Chevron rotation animation |
| **Tab Bar Icon** | SF Symbols | Material Icons | 24×24, active = accent color |

### Шрифты
| Роль | iOS | Android | Fallback |
|------|-----|---------|----------|
| Основной | SF Pro Text | Roboto | system-ui, sans-serif |
| Заголовки | SF Pro Display | Roboto Medium | system-ui, sans-serif |
| Моноширинный | SF Mono | Roboto Mono | monospace |

---

## 7. Доступность (NFR-24, NFR-25, NFR-26, NFR-27)

| Аспект | iOS | Android |
|--------|-----|---------|
| **Screen Reader** | VoiceOver | TalkBack |
| **Label API** | `.accessibilityLabel()` | `contentDescription` |
| **Heading** | `.accessibilityAddTraits(.isHeader)` | `semantics { heading() }` |
| **Hidden Element** | `.accessibilityHidden(true)` | `importantForAccessibility = NO` |
| **Live Announcements** | `.accessibilityAnnouncement()` | `liveRegion = POLITE` |
| **Dynamic Type** | `@ScaledMetric` / Dynamic Type sizes | `sp` units + font scale listener |
| **Bold Text** | Auto-applied by OS when enabled | Manual detection via Configuration |
| **Reduce Motion** | `UIAccessibility.isReduceMotionEnabled` | `Settings.Global.ANIMATOR_DURATION_SCALE == 0f` |
| **Min Touch Target** | 44×44 pt | 48×48 dp |
| **Focus Order** | View hierarchy order | `focusable` + traversal order |
| **Contrast Check** | Accessibility Inspector | Accessibility Scanner app |

---

## 8. Производительность (NFR-03, NFR-12, NFR-13, NFR-15)

| Метрика | iOS Target | Android Target | Инструмент измерения |
|---------|-----------|----------------|---------------------|
| Cold Start | ≤ 2 сек | ≤ 2 сек | Instruments / Firebase Performance |
| Список слотов (7 дней) | ≤ 2 сек (4G) | ≤ 2 сек (4G) | Charles Proxy + stopwatch |
| Детали класса | ≤ 1.5 сек (4G) | ≤ 1.5 сек (4G) | Network inspector |
| Бронирование (round-trip) | ≤ 3 сек (4G) | ≤ 3 сек (4G) | API monitoring |
| APK/IPA Size | ≤ 50 MB | ≤ 50 MB | App Store Connect / Play Console |
| RAM Usage | ≤ 150 MB | ≤ 150 MB | Xcode Memory Graph / Profiler |
| Crash-free Rate | ≥ 99.5% | ≥ 99.5% | Crashlytics / Sentry |

### Оптимизации по платформам
| Оптимизация | iOS | Android |
|-------------|-----|---------|
| Image Format | HEIF / WebP | WebP / AVIF |
| List Rendering | LazyVStack / UICollectionViewDiffableDataSource | LazyColumn / RecyclerView + DiffUtil |
| Image Loading | SDWebImage / Kingfisher (downsampling) | Coil / Glide (downsampling) |
| DB | SwiftData / GRDB | Room |
| Serialization | Codable | Kotlin Serialization / Moshi |
| Background Fetch | BGTaskScheduler | WorkManager |

---

## 9. CI/CD и Tooling (NFR-37)

| Аспект | iOS | Android |
|--------|-----|---------|
| **Build System** | Xcode / xcodebuild | Gradle |
| **CI Runner** | macOS runner | Linux runner |
| **Code Signing** | Apple Developer Account + Fastlane Match | Google Play App Signing + keystore |
| **Beta Distribution** | TestFlight | Firebase App Distribution / Internal Testing |
| **Release** | App Store Connect | Google Play Console |
| **Linting** | SwiftLint | ktlint / detekt |
| **Unit Tests** | XCTest | JUnit 5 / Kotest |
| **UI Tests** | XCUITest | Espresso / Compose Testing |
| **Crash Reporting** | Firebase Crashlytics / Sentry | Firebase Crashlytics / Sentry |
| **Analytics** | Amplitude / Mixpanel SDK | Amplitude / Mixpanel SDK |

---

## 10. Feature Flags (NFR-38, 2-я очередь)

| Аспект | Реализация |
|--------|-----------|
| **SDK** | Firebase Remote Config / LaunchDarkly / Unleash |
| **Локальные флаги** | UserDefaults / DataStore для offline fallback |
| **Granularity** | По платформе, версии ОС, % rollout, user segment |
| **Примеры флагов** | `loyalty_enabled`, `birthday_gift_enabled`, `dark_theme_enabled`, `offline_mode_v2` |
| **Default** | Все фичи 2-й очереди = OFF по умолчанию |

---

## 11. Чек-лист платформенного соответствия

Перед релизом каждой платформы:

### iOS
- [ ] Свайп назад работает на всех экранах со стеком
- [ ] Safe Area учтена (notch, Home indicator, Dynamic Island)
- [ ] VoiceOver тестируется на реальном устройстве
- [ ] Dynamic Type x2.0 не ломает layout
- [ ] Keychain используется для токенов (не UserDefaults)
- [ ] Certificate Pinning активен
- [ ] APNs token регистрируется/удаляется корректно
- [ ] Reduce Motion отключает все motion-анимации
- [ ] App size ≤ 50 MB (IPA)
- [ ] TestFlight build проходит review

### Android
- [ ] Системная кнопка «Назад» работает корректно везде
- [ ] Edge-to-edge display + WindowInsets учтены
- [ ] TalkBack тестируется на реальном устройстве
- [ ] Font scale 2.0 не ломает layout
- [ ] EncryptedSharedPreferences / Keystore для токенов
- [ ] Certificate Pinning активен (OkHttp)
- [ ] FCM token регистрируется/удаляется корректно
- [ ] Notification Channels созданы (Android 8+)
- [ ] APK/AAB size ≤ 50 MB
- [ ] Predictive Back animation подготовлена (Android 14+)

### Cross-platform
- [ ] Deep links работают идентично на обеих платформах
- [ ] Push payload парсится одинаково
- [ ] API error handling маппится в одинаковые UI-паттерны
- [ ] Аналитические события имеют одинаковые имена и параметры
- [ ] Локализация RU/EN полная на обеих платформах
- [ ] Feature flags синхронизированы

---

## 12. Связь с другими документами

| Документ | Что берём оттуда |
|----------|-----------------|
| `navigation-map.md` | Типы навигации, deep link маршруты |
| `ui-kit-tokens.md` | Цвета, типографика, размеры с платформенными адаптациями |
| `gestures-and-animations.md` | Haptic mapping, Reduce Motion, spring-анимации |
| `push-notifications.md` | APNs/FCM интеграция, token lifecycle |
| `accessibility-spec.md` | VoiceOver/TalkBack labels, Dynamic Type testing |
| `offline-and-cache.md` | Платформенные библиотеки кэширования |
| `error-handling-ui.md` | UI-паттерны ошибок (snackbar/banner реализация) |
| `screens-catalog.md` | Список экранов с типами контейнеров |
| `nonfunctional_requirements.md` | NFR-01, NFR-21, NFR-36 как источник ограничений |
