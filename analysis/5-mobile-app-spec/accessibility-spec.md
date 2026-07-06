# Accessibility Specification

Спецификация доступности мобильного приложения кулинарной студии.  
Обеспечивает использование приложения людьми с нарушениями зрения, моторики и когнитивными особенностями. Является обязательным стандартом качества (**NFR-24, NFR-25, NFR-26**).

> **Принцип:** Доступность — не фича, а базовое требование. Каждый экран и компонент должен быть доступен по умолчанию.  
> **Стандарт:** WCAG 2.1 Level AA + платформенные гайдлайны (Apple HIG Accessibility / Material Design Accessibility).

---

## 1. Контрастность текста и фона (NFR-26)

### 1.1. Требования

| Тип контента | Минимальный коэффициент | Стандарт | Проверка |
|-------------|------------------------|----------|----------|
| Обычный текст (< 18pt / < 14pt bold) | ≥ 4.5:1 | WCAG 2.1 AA | [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) |
| Крупный текст (≥ 18pt / ≥ 14pt bold) | ≥ 3:1 | WCAG 2.1 AA | Тот же инструмент |
| Иконки и графические элементы | ≥ 3:1 | WCAG 2.1 AA | Figma Accessibility Plugin |
| Текст поверх изображений | ≥ 4.5:1 | WCAG 2.1 AA | Overlay gradient обязателен |
| Focus indicator (клавиатура) | ≥ 3:1 | WCAG 2.1 AA | Визуальная рамка фокуса |

### 1.2. Запрещённые комбинации (из ui-kit-tokens.md)

| ❌ Не использовать | ✅ Использовать вместо | Причина |
|-------------------|----------------------|---------|
| Серый текст #999999 на белом фоне | #666666 на белом (4.56:1) | Недостаточный контраст |
| Белый текст на оранжевом #F57C00 | Белый на #E65100 (4.63:1) | Акцентный цвет слишком светлый |
| Светло-серый placeholder #CCCCCC | #757575 (4.6:1) | Placeholder должен быть читаем |
| Красный #EF5350 на белом (для мелкого текста) | #D32F2F на белом (5.57:1) | Error-текст требует высокого контраста |

### 1.3. Текст поверх фотографий (SCR-01, SCR-02)
- **Обязательный overlay:** `linear-gradient(to top, rgba(0,0,0,0.6), transparent)` под текстом
- **Проверка:** Контраст проверяется для *самого светлого* участка фотографии под текстом
- **Fallback:** Если фото слишком яркое — увеличить opacity overlay до 0.7–0.8

---

## 2. Screen Reader (NFR-24)

### 2.1. Общие правила

| Правило | Описание |
|---------|----------|
| **Логический порядок чтения** | Элементы озвучиваются в визуальном порядке сверху вниз, слева направо. Не нарушать DOM/view hierarchy |
| **Осмысленные labels** | Каждое интерактивное элемент имеет понятное название. Не «кнопка», а «Записаться на мастер-класс» |
| **Тип элемента** | Screen reader объявляет тип: «кнопка», «переключатель», «заголовок», «ссылка» |
| **Состояние** | Объявляется текущее состояние: «выбрано», «развёрнуто», «disabled», «загружается» |
| **Изображения** | Декоративные изображения скрыты от SR. Информационные имеют alt-текст |
| **Динамический контент** | Изменения статуса, ошибки, загрузки объявляются через Live Region / Accessibility Announcements |

### 2.2. Спецификация accessibility labels по экранам

#### SCR-01: Главный экран
| Элемент | VoiceOver / TalkBack Label | Trait / Role |
|---------|---------------------------|--------------|
| Карточка слота | «[Название класса], [дата] в [время], шеф [имя], рейтинг [X], [N] свободных мест из [M], цена [цена] рублей» | Button / Link |
| Фильтр | «Фильтры, [N] активных, кнопка» | Button |
| Дата в ленте | «[День недели] [число], выбрано» / «не выбрано» | Tab / Toggle |
| Skeleton loader | «Загрузка расписания» | Static Text |
| Empty state | «Пока нет доступных классов. Кнопка Обновить» | Header + Button |

#### SCR-02: Детали класса
| Элемент | VoiceOver / TalkBack Label | Trait / Role |
|---------|---------------------------|--------------|
| Фотогалерея | «Фото блюда [N] из [M], изображение» | Image |
| Статус «Отменён» | «Класс отменён студией. Причина: [причина]» | Alert / Static Text |
| Кнопка «Записаться» | «Записаться на [название класса], цена [цена] рублей» | Button |
| Адрес | «Адрес студии: [адрес]. Кнопка Построить маршрут» | Text + Button |
| Отзыв | «Отзыв от [имя], оценка [N] звёзд: [текст отзыва]» | Static Text |

#### SCR-03: Бронирование (Bottom Sheet)
| Элемент | VoiceOver / TalkBack Label | Trait / Role |
|---------|---------------------------|--------------|
| Handle | «Перетащите для изменения размера листа» | Adjustable |
| Сегмент экипировки | «Экипировка, [Своя/Прокат], выбрано. Переключатель» | Segmented Control |
| Поле аллергий | «Временные аллергии, текстовое поле, необязательно» | Text Field |
| Итого | «Итого к оплате: [сумма] рублей» | Static Text |
| Кнопка подтверждения | «Подтвердить бронирование, [сумма] рублей» | Button |

#### SCR-07: Оценка
| Элемент | VoiceOver / TalkBack Label | Trait / Role |
|---------|---------------------------|--------------|
| Звезда рейтинга | «Оценка шефа, [N] из 5 звёзд, кнопка» | Adjustable / Rating |
| Комментарий | «Комментарий, текстовое поле, необязательно, [N] из 500 символов» | Text Field |

### 2.3. Платформенная реализация

| Аспект | iOS (SwiftUI/UIKit) | Android (Compose/XML) |
|--------|--------------------|--------------------|
| Label | `.accessibilityLabel("...")` | `contentDescription = "..."` |
| Hint | `.accessibilityHint("...")` | `contentDescription` (combined) |
| Trait/Role | `.accessibilityAddTraits(.isButton)` | `semantics { role = Role.Button }` |
| Heading | `.accessibilityAddTraits(.isHeader)` | `semantics { heading() }` |
| Hidden (декор) | `.accessibilityHidden(true)` | `importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO` |
| Live Region | `.accessibilityAnnouncement("...")` | `liveRegion = LiveRegionMode.POLITE` |
| Grouping | `.accessibilityElement(children: .combine)` | `mergeDescendants = true` |
| Custom Action | `.accessibilityAction(named: "...")` | `customActions = listOf(...)` |

---

## 3. Dynamic Type / Масштабирование шрифтов (NFR-25)

### 3.1. Требования
- Поддержка масштабирования от **x0.85 до x2.0** (iOS: AX → Display & Text Size → Larger Text)
- Поддержка **Bold Text** (iOS: Settings → Accessibility → Bold Text)
- При x2.0: весь контент доступен без горизонтального скролла
- Никаких фиксированных высот у текстовых контейнеров
- Перенос строк разрешён и ожидаем

### 3.2. Поведение компонентов при увеличении

| Компонент | x1.0 | x1.5 | x2.0 |
|-----------|------|------|------|
| Карточка слота | Компактная, однострочное название | Название переносится на 2 строки | Вертикальный стек, фото сверху, текст снизу |
| Bottom Sheet | Высота 92% экрана | Высота адаптируется под контент | Может потребовать скролл внутри sheet |
| Табы | Горизонтальный ряд | Увеличенные табы | Вертикальный список или скролл табов |
| Звёзды рейтинга | 44×44 pt | 52×52 pt | 60×60 pt (минимум!) |
| Кнопки | Фиксированная высота 56 pt | Высота растёт с текстом | Min height 56 pt, padding увеличивается |
| Snackbar | Однострочный текст | Перенос на 2 строки | Полноэкранный banner вместо snackbar |

### 3.3. Адаптивные layout-правила
```swift
// iOS: Использовать @ScaledMetric для размеров, зависящих от шрифта
@ScaledMetric(relativeTo: .body) private var iconSize: CGFloat = 24
@ScaledMetric(relativeTo: .body) private var spacing: CGFloat = 16

// НЕ использовать фиксированные значения для текстовых контейнеров
// ❌ .frame(height: 44)
// ✅ .frame(minHeight: 44)
```
```kotlin
// Android: Использовать sp для текста, dp только для нетекстовых элементов
// ❌ textSize = 16.dp
// ✅ textSize = 16.sp
// ❌ Modifier.height(44.dp) для текстовой кнопки
// ✅ Modifier.defaultMinSize(minHeight = 44.dp)
```

### 3.4. Тестирование
- **iOS:** Simulator → Features → Accessibility Inspector → Dynamic Type slider
- **Android:** Settings → Display → Font size → Max + Display size → Max
- **Чек-лист:** Нет обрезанного текста, нет перекрытий, все кнопки тапабельны, скролл работает

---

## 4. Touch Target Size (NFR-27)

### 4.1. Минимальные размеры

| Платформа | Минимум | Рекомендовано | Источник |
|-----------|---------|---------------|----------|
| iOS | 44×44 pt | 48×48 pt | Apple HIG |
| Android | 48×48 dp | 56×56 dp | Material Design 3 |
| Web (WCAG) | 44×44 CSS px | — | WCAG 2.1 SC 2.5.5 |

### 4.2. Реализация малого визуального размера с большой touch area

```swift
// iOS: Визуально маленькая иконка, но большая зона нажатия
Button(action: action) {
    Image(systemName: "xmark")
        .frame(width: 24, height: 24)
}
.frame(minWidth: 44, minHeight: 44) // Touch target
.contentShape(Rectangle())           // Вся область тапабельна
```
```kotlin
// Android: Box с min size вокруг маленькой иконки
Box(
    modifier = Modifier
        .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
        .clickable(onClick = action),
    contentAlignment = Alignment.Center
) {
    Icon(Icons.Default.Close, contentDescription = "Закрыть", 
         modifier = Modifier.size(24.dp))
}
```

### 4.3. Элементы, требующие проверки
- [ ] Иконки в навбаре (×, ←, ⚙️)
- [ ] Звёзды рейтинга (каждая звезда ≥ 44pt)
- [ ] Чипы фильтров
- [ ] Ссылки в тексте отзывов
- [ ] Кнопки внутри карточек
- [ ] Drag handle bottom sheet
- [ ] Переключатели (toggles)

---

## 5. Reduce Motion (NFR-24, NFR-14)

### 5.1. Поведение при включённом «Уменьшение движения»

| Анимация | Normal | Reduce Motion |
|----------|--------|---------------|
| Push/Pop transition | Slide + Spring | Crossfade (opacity only) |
| Bottom Sheet slide | Spring animation | Instant appear/disappear |
| Skeleton shimmer | Gradient sweep | Static gray placeholder |
| Конфетти | Particle burst | Отключено полностью |
| Parallax | Background movement | Отключено |
| Scale on press | 1.0 → 0.96 → 1.0 | Отключено |
| Star fill animation | Scale + color | Instant color change |
| Pull-to-refresh | Spinner rotation | Static indicator |

### 5.2. Детекция
```swift
// iOS
if UIAccessibility.isReduceMotionEnabled {
    // Отключить motion-анимации
}
// Слушать изменения: NotificationCenter.didChangeNotification
```
```kotlin
// Android
val scale = Settings.Global.getFloat(
    contentResolver, 
    Settings.Global.ANIMATOR_DURATION_SCALE, 
    1f
)
val isReduceMotion = scale == 0f
```

---

## 6. Цветовая независимость

Информация никогда не должна передаваться **только** цветом.

| ❌ Плохо | ✅ Хорошо |
|----------|----------|
| Статус брони определяется только цветом бейджа | Цвет + текст («Подтверждена») + иконка (✓) |
| Ошибка поля показывается только красной обводкой | Красная обводка + иконка ⚠️ + текстовое сообщение |
| Активный таб отличается только цветом | Цвет + жирный шрифт + подчёркивание |
| Доступность проката показывается только серым цветом | Disabled + иконка 🔒 + текст «Все комплекты заняты» |
| Рейтинг показывается только звёздами | Звёзды + числовое значение «4.8» |

---

## 7. Клавиатурная навигация (iPad / External Keyboard)

| Требование | Реализация |
|------------|-----------|
| Все интерактивные элементы достижимы Tab | Logical focus order совпадает с визуальным |
| Видимый focus indicator | Рамка ≥ 3:1 контраст, скругление соответствует элементу |
| Escape закрывает модалки/sheets | `onExitCommand` / `backHandler` |
| Enter/Space активирует кнопки | Native behavior |
| Arrow keys в списках | Up/Down navigation |

---

## 8. Чек-лист доступности экрана

Для каждого экрана перед релизом:

### Контраст
- [ ] Все текстовые пары проверены на ≥ 4.5:1
- [ ] Текст поверх фото имеет overlay и проходит проверку
- [ ] Disabled-состояния имеют ≥ 3:1 контраст

### Screen Reader
- [ ] Все интерактивные элементы имеют осмысленные labels
- [ ] Декоративные изображения скрыты
- [ ] Порядок чтения логичен
- [ ] Динамические изменения объявляются (Live Region)
- [ ] Группировка связанных элементов (карточка = один элемент)

### Dynamic Type
- [ ] Протестировано на x2.0: нет обрезки, нет перекрытий
- [ ] Текстовые контейнеры используют min-height, не fixed height
- [ ] Горизонтальный скролл отсутствует при x2.0
- [ ] Bold Text поддерживается

### Touch Targets
- [ ] Все интерактивные элементы ≥ 44×44 pt (iOS) / 48×48 dp (Android)
- [ ] Маленькие иконки имеют расширенную touch area
- [ ] Звёзды рейтинга individually tappable ≥ 44pt

### Motion
- [ ] Reduce Motion отключает все non-essential анимации
- [ ] Контент доступен без анимаций

### Цветовая независимость
- [ ] Статусы различимы без цвета (текст + иконка)
- [ ] Ошибки имеют текстовое описание, не только цвет

---

## 9. Инструменты тестирования

| Инструмент | Платформа | Назначение |
|------------|-----------|------------|
| **Accessibility Inspector** | iOS Simulator | Инспекция labels, traits, contrast |
| **VoiceOver** | iOS Device | Ручное тестирование screen reader |
| **TalkBack** | Android Device | Ручное тестирование screen reader |
| **Accessibility Scanner** | Android | Автоматическая проверка контраста, touch targets |
| **Stark / A11y Color Checker** | Figma | Проверка контраста в дизайне |
| **Color Oracle** | Desktop | Симуляция дальтонизма |
| **axe DevTools Mobile** | iOS/Android | Автоматизированное тестирование в CI |

---

## 10. Связь с другими документами

| Документ | Что берём оттуда |
|----------|-----------------|
| `ui-kit-tokens.md` | Цветовая палитра с проверенными контрастами, размеры touch targets |
| `screens-catalog.md` | Список экранов для применения чек-листа |
| `gestures-and-animations.md` | Reduce Motion спецификация, haptic feedback |
| `navigation-map.md` | Focus order при навигации между экранами |
| `error-handling-ui.md` | Доступные паттерны ошибок (текст + иконка + цвет) |
| `nonfunctional_requirements.md` | NFR-24, NFR-25, NFR-26 как источник требований |
