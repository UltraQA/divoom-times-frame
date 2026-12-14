# Weather Widget Style Guide

Версия: `v1`
Назначение: единая визуальная и техническая спецификация квадратных weather-виджетов для Divoom Time Frame и SwiftUI preview.

Канонические названия погодных вариантов:

- `square Pixel Weather` — квадратный пиксельный виджет;
- `wide Cartoon Weather` — широкий дружелюбный мультяшный виджет;
- `forecast Minimal Weather` — прогнозный минималистичный виджет.

В имени сначала указывается композиционный вариант (`square`, `wide`, `forecast`), затем style name. `widgetId`, `variant` и `weatherStyle` должны соответствовать этому имени.

## 1. Базовые правила проекта

- Канонический canvas устройства: `800×1280`.
- Погодный виджет проектируется как независимый модуль, а не как часть фонового JPEG.
- Фон, декоративная графика, live/data-слоты и транспорт данных хранятся раздельно.
- Для устройства финальный экран проверяется в device raster preview; browser preview не считается доказательством firmware-совместимости.
- Новый style ID или ClockId создаётся только при утверждённом изменении композиции/структуры.
- В каждый preview должны входить короткие и стрессовые значения: длинный город, отрицательная температура, `—`, `OFFLINE` и отсутствие данных.

## 2. Прозрачность

Прозрачный фон является значением по умолчанию для weather-модуля.

Использовать прозрачный PNG, когда:

- карточка должна лежать поверх фоновой сцены или skyline;
- стиль строится на типографике, иконке, рамке или divider без отдельной поверхности;
- контраст обеспечивается фоном экрана, а не заливкой карточки.

Использовать непрозрачную/полупрозрачную поверхность только когда она является частью стиля:

- `pixel`: тёмная панель допускается для читаемости и пиксельной иерархии;
- `minimal`: белая или cream-поверхность допускается как самостоятельная editorial-карточка;
- `cartoon`: мягкая пастельная поверхность допускается для иллюстративного 3D-объекта;
- `glass`: допускается полупрозрачное стекло, но без непрозрачного прямоугольного фона.

Запрещено запекать в background данные, часы, дату или динамическую погоду. Если используется поверхность, она должна быть отдельным слоем и не содержать текстовых значений.

## 3. Контентная иерархия

Порядок важности:

1. текущая температура;
2. город или локация;
3. состояние погоды;
4. high/low;
5. дополнительная метаинформация: ощущается как, влажность, ветер.

Минимальный контракт виджета:

```text
location: Stockholm
temperature: 18°
condition: Partly Cloudy
highLow: H 21°  L 13°
```

Текстовые слоты должны иметь явное поведение при переполнении: уменьшение размера в пределах профиля или truncate. Автоматический wrap запрещён, если он не подтверждён firmware.

## 4. Геометрия квадратного виджета

- Базовая форма: квадрат `1:1`.
- Рекомендуемые внутренние отступы: `24–32 px` на device canvas.
- Минимальная safe area до края: `16 px`.
- Температура занимает примерно `35–45%` визуальной высоты карточки.
- Иконка занимает `20–30%` площади и не конкурирует с температурой.
- Между городом и температурой: `8–16 px`.
- Между состоянием и high/low: `16–24 px`.
- Divider используется только как смысловой разделитель, не как декоративная сетка.

Масштабирование:

- `contain` — для самостоятельной иконки или полностью видимой сцены;
- `cover` — для background/texture, когда допустимо кадрирование;
- `stretch` — не использовать для иконок, текста и skyline.

## 5. Style IDs

### `ios-native`

- Назначение: спокойный системный виджет, близкий к Apple Weather.
- Фон: прозрачный или `#FFFFFF` с opacity `0.86`.
- Text: `#111111`; secondary: `#6B6B70`; accent: `#F5B400`.
- Радиус: `20 px`.
- Линии: `1 px`, `#D9D9DE`.
- Иконки: простые line/fill glyphs без декоративного шума.
- SwiftUI mapping: `DashboardWidgetSurface`, `DashboardTextSlot`, `DashboardStatusIcon`, `DashboardDivider`.

### `glass`

- Назначение: воздушный weather-контент поверх sky/background сцены.
- Фон: прозрачный; glass surface — белый с opacity `0.18–0.28`.
- Border: белый с opacity `0.35`, `1 px`.
- Accent: sky blue `#7CCBFF`, warm sun `#FFD45A`.
- Эффекты: blur и мягкий highlight допустимы только в preview; для device raster использовать заранее проверенный bitmap.
- Запрещено: тяжёлая тень и полностью непрозрачная синяя карточка.

### `dark-neon`

- Назначение: ночной sci-fi dashboard.
- Фон: прозрачный; если нужен surface, использовать `#08111F` с opacity до `0.88`.
- Text: `#F4FBFF`; accent cyan: `#19E9EF`; secondary accent violet: `#A66BFF`.
- Линии: тонкие cyan/violet gradients только в raster preview.
- Радиус: `16–20 px`.
- Иконки: контурные, с одним главным glow-акцентом.

### `editorial`

- Назначение: premium/minimal weather card с журнальной иерархией.
- Фон: по умолчанию прозрачный; cream surface `#FFFDF8` разрешён.
- Text: `#242321`; accent: terracotta `#B96D52`.
- Температура: крупный serif/display-профиль.
- Остальной текст: нейтральный sans-serif или зарегистрированный device font.
- Линии: `1 px`, без glow и объёмных теней.

### `cartoon`

- Назначение: дружелюбный иллюстративный dashboard.
- Фон: прозрачный или пастельная surface `#FFF9E9`.
- Text: `#26324A`; accent: coral `#F26B5B`; secondary: lavender/sky blue.
- Иконки: мягкие 3D/flat объекты с единым направлением света.
- Радиус: `28 px`.
- Тень: мягкая, короткая, без чёрного контура.

Канонический variant для device-теста: `wide Cartoon Weather` (`variant: wide`, `weatherStyle: cartoon`).

### `monochrome`

- Назначение: функциональный высококонтрастный режим.
- Фон: полностью прозрачный или белый/чёрный по контексту.
- Text и line: один контрастный цвет.
- Иконки: геометрические glyphs, без цвета и градиентов.
- Приоритет: читаемость, контраст, минимальное количество слоёв.

Канонический minimal forecast использует `forecast Minimal Weather` (`variant: forecast`, `weatherStyle: minimal`).

## 6. Типографика

Роли:

| Роль | Назначение | Базовый размер | Правило |
|---|---|---:|---|
| `hero` | температура | 104 | самый крупный слот, без wrap |
| `title` | город | 30 | single line, truncate при необходимости |
| `body` | состояние/high-low | 26 | medium, проверять длинные состояния |
| `caption` | вторичная мета | 20 | не использовать для главной температуры |

Для device pipeline `fontId` и `size` — это параметры устройства, а не CSS-размеры. Используется только зарегистрированный font profile; системный fallback запрещён. Для SwiftUI preview применяется токенизированный `Font`-профиль, визуально откалиброванный с device renderer.

## 7. SwiftUI-компоненты

Каждый визуальный элемент должен иметь соответствующий компонент:

```swift
DashboardWidgetSurface
DashboardWidgetFrame
DashboardTextSlot
DashboardStatusIcon
DashboardDivider
```

Рекомендуемая композиция:

```swift
DashboardWidgetSurface(style: style) {
    VStack(alignment: .leading, spacing: tokens.spacing.sm) {
        DashboardTextSlot(role: .title, text: weather.location)
        HStack(alignment: .center, spacing: tokens.spacing.md) {
            DashboardTextSlot(role: .hero, text: weather.temperature)
            DashboardStatusIcon(condition: weather.condition, style: style)
        }
        DashboardTextSlot(role: .body, text: weather.condition)
        DashboardDivider(style: style)
        DashboardTextSlot(role: .caption, text: weather.highLow)
    }
    .padding(tokens.spacing.lg)
}
```

View остаётся декларативным и не содержит сетевой логики. Данные и состояния `loading/error/offline/empty` приходят из ViewModel или отдельно внедряемого use case.

## 8. Prompt contract для ImageGen

Каждая генерация должна явно указывать:

```text
Use case: ui-mockup
Asset type: transparent square weather widget module
Style ID: <ios-native|glass|dark-neon|editorial|cartoon|monochrome>
Canvas: square 1:1, no device frame
Background: transparent unless the selected style explicitly requires a surface
Content: location, temperature, condition, high/low
Composition: temperature first, icon secondary, generous safe area
Constraints: no baked-in clock/date, no logo, no watermark, no unrelated text
```

Для серии виджетов меняются только `Style ID`, palette, border/surface rules и допустимые icon assets. Контент, геометрический контракт и иерархия остаются неизменными.

Сгенерированные полноразмерные карточки из `assets/divoom-time-frame/weather-reference/`
используются только как SwiftUI/reference assets. Их нельзя напрямую загружать как
live weather widget на Divoom, потому что текстовые значения уже запечены в PNG.
Для device-версии поверхность и декоративная иконка могут быть raster-слоем, но
город, температура, condition и high/low должны оставаться отдельными data/native
слотами.

## 9. Definition of Done

- Есть уникальные `widgetId` и `styleId`.
- Зафиксированы `x/y/w/h`, font profile, alignment и внутренние отступы.
- PNG имеет alpha, если style не требует surface.
- Проверены короткие, длинные, отрицательные и отсутствующие значения.
- Проверены `800×1280` canvas, safe areas и отсутствие выхода за границы.
- Отдельно проверены browser preview и device raster preview.
- Background, weather module и data snapshot хранятся раздельно.
- Перед device write сохранён backup текущего ClockId; загрузка выполняется только после подтверждения preview.
