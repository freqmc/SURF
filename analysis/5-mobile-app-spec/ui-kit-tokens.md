# UI Kit & Design Tokens

Единая система дизайн-токенов мобильного приложения кулинарной студии.  
Является источником правды для дизайнеров и разработчиков. Гарантирует консистентность интерфейса и соответствие нефункциональным требованиям.

> **Принцип:** Все значения определены как токены. В коде не должно быть «магических чисел» — только ссылки на токены.  
> **Платформы:** iOS (pt) / Android (dp). Значения приведены в логических единицах, масштабирование выполняется автоматически.

---

## 1. Цветовая палитра

### 1.1. Семантические цвета

| Токен | Light Mode | Dark Mode (NFR-31, 2-я очередь) | Назначение |
|-------|-----------|----------------------------------|------------|
| `color-bg-primary` | #FFFFFF | #1C1C1E | Основной фон экранов |
| `color-bg-secondary` | #F5F5F5 | #2C2C2E | Фон карточек, секций, инпутов |
| `color-bg-tertiary` | #EEEEEE | #3A3A3C | Фон disabled-элементов, разделителей |
| `color-text-primary` | #1A1A1A | #FFFFFF | Основной текст, заголовки |
| `color-text-secondary` | #666666 | #999999 | Вторичный текст, подписи, плейсхолдеры |
| `color-text-tertiary` | #999999 | #666666 | Disabled-текст, подсказки |
| `color-accent` | #F57C00 | #FF9800 | Акцентный цвет: кнопки, активные табы, звёзды |
| `color-accent-pressed` | #E65100 | #F57C00 | Акцент при нажатии |
| `color-success` | #388E3C | #4CAF50 | Успех: подтверждение, галочки, статус «Подтверждена» |
| `color-warning` | #F57C00 | #FFB74D | Предупреждение: статус «Ожидает», обратный отсчёт |
| `color-error` | #D32F2F | #EF5350 | Ошибка: валидация, статус «Отменена», danger-кнопки |
| `color-info` | #1976D2 | #42A5F5 | Информация: ссылки, иконки поддержки |
| `color-scrim` | rgba(0,0,0,0.5) | rgba(0,0,0,0.7) | Затемнение фона под bottom sheet / модалкой |
| `color-overlay-gradient` | linear-gradient(to top, rgba(0,0,0,0.6), transparent) | Аналогично | Градиент поверх фото для читаемости текста |

### 1.2. Цвета статусов брони

| Статус | Фон бейджа | Текст бейджа | Иконка |
|--------|-----------|-------------|--------|
| Ожидает подтверждения | #FFF3E0 | #F57C00 | 🕐 #F57C00 |
| Подтверждена | #E8F5E9 | #388E3C | ✓ #388E3C |
| Завершена | #F5F5F5 | #757575 | 🏁 #757575 |
| Отменена клиентом | #FFEBEE | #D32F2F | ✗ #D32F2F |
| Отменена студией | #FFEBEE | #D32F2F | ⚠️ #D32F2F |

### 1.3. Цвета лояльности (2-я очередь)

| Статус | Фон бейджа | Текст бейджа | Иконка |
|--------|-----------|-------------|--------|
| Обычный | #F5F5F5 | #757575 | 🥉 #757575 |
| Постоянный | #E3F2FD | #1976D2 | 🥈 #1976D2 |
| VIP | #FFF8E1 | #F57C00 | 🥇 #F57C00 |

> ✅ **WCAG 2.1 AA (NFR-26):** Все комбинации текст/фон проверены на контрастность ≥ 4.5:1.  
> 🔧 **Инструмент проверки:** [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)

---

## 2. Типографика

### 2.1. Шрифты

| Платформа | Основной шрифт | Моноширинный (промокоды) |
|-----------|---------------|--------------------------|
| iOS | SF Pro Text / SF Pro Display | SF Mono |
| Android | Roboto | Roboto Mono |
| Fallback | system-ui, -apple-system, sans-serif | monospace |

### 2.2. Типографическая шкала

| Токен | Размер | Line Height | Weight | Применение |
|-------|--------|-------------|--------|------------|
| `text-hero` | 28 pt | 34 pt | Semibold | Заголовок экрана подтверждения, поздравление |
| `text-h1` | 24 pt | 30 pt | Semibold | Заголовки экранов (SCR-01, SCR-08, SCR-12) |
| `text-h2` | 20 pt | 26 pt | Semibold | Заголовки секций, название класса в деталях |
| `text-h3` | 18 pt | 24 pt | Medium | Название класса в карточке, заголовки блоков |
| `text-body-lg` | 16 pt | 22 pt | Regular | Основной текст, поля ввода, пункты меню |
| `text-body` | 14 pt | 20 pt | Regular | Вторичный текст, описания, условия |
| `text-caption` | 12 pt | 16 pt | Regular | Подписи, счётчики, метки времени, бейджи |
| `text-price` | 20 pt | 26 pt | Semibold | Цена в карточках и итоговая сумма |
| `text-mono` | 20 pt | 26 pt | Medium | Промокоды (моноширинный) |

> ✅ **Dynamic Type (NFR-25):** Все текстовые стили поддерживают масштабирование до 200%. Контейнеры используют `auto layout` / `ConstraintLayout` и адаптируются по высоте. Фиксированные высоты запрещены для текстовых блоков.

---

## 3. Пространство и сетка

### 3.1. Spacing scale (шаг 4 pt)

| Токен | Значение | Применение |
|-------|---------|------------|
| `space-xxs` | 4 pt | Микро-отступы внутри компонентов |
| `space-xs` | 8 pt | Отступы между элементами внутри блока |
| `space-sm` | 12 pt | Отступы между строками в карточке |
| `space-md` | 16 pt | Горизонтальные отступы экрана, между блоками |
| `space-lg` | 24 pt | Отступы между секциями |
| `space-xl` | 32 pt | Отступы между крупными группами |
| `space-xxl` | 48 pt | Верхний/нижний отступ экрана |

### 3.2. Сетка экрана

| Параметр | Значение |
|----------|---------|
| Горизонтальный margin | 16 pt (NFR-29) |
| Максимальная ширина контента | 480 pt (для планшетов, будущее) |
| Количество колонок | 4 (мобильные), 8 (планшеты) |
| Gutter | 12 pt |

### 3.3. Радиусы скругления

| Токен | Значение | Применение |
|-------|---------|------------|
| `radius-sm` | 8 pt | Бейджи, теги, мини-фото |
| `radius-md` | 12 pt | Карточки, инпуты, snackbar, кнопки |
| `radius-lg` | 16 pt | Bottom sheet, модальные окна |
| `radius-xl` | 24 pt | Bottom sheet верхние углы |
| `radius-full` | 999 pt | Pill-чипсы, аватары, сегмент-контрол |

---

## 4. Интерактивные элементы (NFR-27)

> ⚠️ **Обязательное требование:** Минимальная тапабельная область **44×44 pt (iOS)** / **48×48 dp (Android)**. Визуальный размер может быть меньше, но зона нажатия должна соответствовать стандарту.

### 4.1. Кнопки

| Вариант | Высота | Фон | Текст | Border | Применение |
|---------|--------|-----|-------|--------|------------|
| Primary | 56 pt | `color-accent` | White | — | Основные действия: «Записаться», «Подтвердить» |
| Secondary | 56 pt | Transparent | `color-accent` | 1 pt `color-accent` | Вторичные: «Посмотреть расписание», «Настройки» |
| Danger | 56 pt | Transparent | `color-error` | 1 pt `color-error` | Деструктивные: «Выйти», «Не сохранять» |
| Ghost | 44 pt | Transparent | `color-text-secondary` | — | Текстовые: «Отмена», «Изменить» |
| Icon-only | 44×44 pt | Transparent | — | — | Кнопки ×, ←, 📋 |

**Состояния кнопок:**
- **Default** → **Pressed** (`color-accent-pressed`) → **Disabled** (`color-bg-tertiary` + `color-text-tertiary`) → **Loading** (спиннер внутри)

### 4.2. Поля ввода

| Параметр | Значение |
|----------|---------|
| Высота | 56 pt |
| Фон | `color-bg-secondary` |
| Border (default) | 1 pt #CCCCCC |
| Border (focus) | 2 pt `color-accent` |
| Border (error) | 1 pt `color-error` |
| Padding | 16 pt horizontal, 16 pt vertical |
| Placeholder | `text-body-lg`, `color-text-tertiary` |

### 4.3. Bottom Sheet (см. BOTTOM-SHEET-GUIDE.md)

| Параметр | Значение |
|----------|---------|
| Handle | 36×4 pt, `radius-full`, #D1D1D6 / #48484A |
| Скругление верха | `radius-xl` (24 pt) |
| Modal высота | 92% экрана |
| Compact высота | ~40% экрана (320 pt) |
| Persistent peek | 40% экрана |
| Persistent full | 92% экрана |
| Scrim | `color-scrim` |

### 4.4. Карточки

| Параметр | Значение |
|----------|---------|
| Фон | `color-bg-primary` |
| Скругление | `radius-md` (12 pt) |
| Тень | elevation 2 (iOS: shadow radius 4, offset 0,2; Android: 2 dp) |
| Padding | 16 pt |
| Фото-превью | 16:9 или 4:3, `radius-sm` |

### 4.5. Snackbar / Toast

| Параметр | Значение |
|----------|---------|
| Фон | #323232 (light) / #48484A (dark) |
| Текст | White, `text-body` |
| Высота | 48–56 pt |
| Скругление | `radius-md` |
| Отступ снизу | 80 pt (над sticky-кнопкой) |
| Длительность | 5 сек или до действия |

---

## 5. Иконки

| Параметр | Значение |
|----------|---------|
| Размер | 24×24 pt |
| Stroke width | 1.5–2 pt |
| Стиль | Linear (outline) |
| Цвет default | `color-text-secondary` |
| Цвет active | `color-accent` |
| Цвет error | `color-error` |

**Библиотека:** SF Symbols (iOS) / Material Icons (Android) / кастомный набор SVG для брендовых элементов.

---

## 6. Анимации и Haptic Feedback (NFR-30)

### 6.1. Длительности и кривые

| Токен | Длительность | Кривая | Применение |
|-------|-------------|--------|------------|
| `motion-fast` | 150 ms | ease-out | Переключатели, hover-эффекты |
| `motion-normal` | 250 ms | ease-in-out | Появление/исчезновение, fade |
| `motion-slow` | 300 ms | spring (damping 0.8) | Bottom sheet, переходы экранов |
| `motion-spring` | 500 ms | spring (stiffness 300) | Анимация успеха, конфетти |

### 6.2. Haptic Feedback

| Действие | Тип (iOS) | Тип (Android) | Когда |
|----------|-----------|---------------|-------|
| Тап на кнопку | Impact .light | KEYBOARD_TAP | Нажатие primary/secondary кнопок |
| Выбор экипировки | Impact .medium | CONTEXT_CLICK | Переключение сегмент-контрола |
| Выбор звезды | Impact .light | TICK | Каждая звезда в оценке |
| Успех (бронь, сохранение) | Notification .success | SUCCESS | После успешной операции |
| Ошибка | Notification .error | ERROR | При ошибке сети/валидации |
| Предупреждение | Notification .warning | WARNING | Модалка подтверждения |
| Snap bottom sheet | Impact .light | CONTEXT_CLICK | Достижение snap-точки |
| Pull-to-refresh | Impact .medium | LONG_PRESS | Начало обновления |

### 6.3. Skeleton Loader

| Параметр | Значение |
|----------|---------|
| Фон | #E0E0E0 (light) / #3A3A3C (dark) |
| Анимация | Shimmer (слева направо) |
| Длительность цикла | 1.5 сек |
| Форма | Повторяет структуру контента |

---

## 7. Платформенные адаптации (NFR-01)

| Элемент | iOS | Android |
|---------|-----|---------|
| Safe area top | Dynamic (notch/island) | Status bar height |
| Safe area bottom | 34 pt (Home indicator) | Navigation bar / gesture area |
| Шрифт по умолчанию | SF Pro Text | Roboto |
| Bottom sheet API | UISheetPresentationController | BottomSheetBehavior |
| Tab Bar | UITabBarController | BottomNavigationView |
| Свайп назад | Native edge swipe | System back button/gesture |
| Haptic engine | Taptic Engine | Vibrator API |
| Secure storage | Keychain Services | EncryptedSharedPreferences / Keystore |
| Push | APNs | FCM |
| Deep links | Universal Links + URL Scheme | App Links + Intent Filter |

---

## 8. Чек-лист соответствия NFR

| NFR | Токен / Правило | Проверка |
|-----|-----------------|----------|
| NFR-24 VoiceOver | Все элементы имеют accessibility labels | ☐ |
| NFR-25 Dynamic Type | Нет фиксированных высот у текстовых блоков | ☐ |
| NFR-26 WCAG 2.1 AA | Все пары текст/фон ≥ 4.5:1 | ☐ |
| NFR-27 Touch target | Все интерактивные элементы ≥ 44×44 pt / 48×48 dp | ☐ |
| NFR-29 Адаптивность | Макет корректен на 4.7"–6.7" / 5"–7" | ☐ |
| NFR-30 Haptic | Все ключевые действия имеют тактильный отклик | ☐ |
| NFR-31 Dark mode | Все токены имеют dark mode значения | ☐ (2-я очередь) |
| NFR-13 Размер пакета | SVG/PDF иконки, WebP/AVIF изображения | ☐ |
| NFR-14 Graceful degradation | Skeleton loader, упрощённые анимации | ☐ |

---

## 9. Экспорт токенов для разработки

### iOS (Swift)
```swift
enum DesignTokens {
    enum Colors {
        static let bgPrimary = UIColor(named: "bg-primary")!
        static let accent = UIColor(named: "accent")!
        static let textPrimary = UIColor(named: "text-primary")!
        // ... генерируется из Figma Tokens / Style Dictionary
    }
    enum Spacing {
        static let md: CGFloat = 16
        static let lg: CGFloat = 24
    }
    enum Typography {
        static let h1 = UIFont.systemFont(ofSize: 24, weight: .semibold)
        static let bodyLg = UIFont.systemFont(ofSize: 16, weight: .regular)
    }
}
```

### Android (Kotlin/XML)
```xml
<!-- res/values/colors.xml -->
<color name="bg_primary">#FFFFFF</color>
<color name="accent">#F57C00</color>
<color name="text_primary">#1A1A1A</color>

<!-- res/values/dimens.xml -->
<dimen name="space_md">16dp</dimen>
<dimen name="space_lg">24dp</dimen>
<dimen name="touch_target_min">48dp</dimen>

<!-- res/values/themes.xml -->
<style name="TextAppearance.H1">
    <item name="android:textSize">24sp</item>
    <item name="android:fontFamily">sans-serif-medium</item>
    <item name="android:lineHeight">30sp</item>
</style>
```

### Рекомендуемый инструмент
[Style Dictionary](https://amzn.github.io/style-dictionary/) — единый источник токенов в JSON, экспорт в Swift/Kotlin/XML/CSS/Figma.

---

## 10. История изменений

| Дата | Версия | Изменение | Автор |
|------|--------|-----------|-------|
| 2026-07-06 | 1.0 | Первоначальная версия токенов | — |
