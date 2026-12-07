# Divoom Time Frame — style packs

Три редактируемых style pack для канваса `800×1280`:

- `pixel/` — ретро-пиксельный dashboard;
- `minimal/` — спокойный editorial/minimal dashboard;
- `cartoon/` — дружелюбный мультяшный city dashboard.

Каждый pack разделён на независимые слои:

- `background.jpg` — device-ready фон;
- `layers/widgets.svg` — поверхности виджетов;
- `layers/frames.svg` — рамки и контейнеры;
- `layers/dividers.svg` — разделители и направляющие;
- `layers/icons.svg` — декоративные иконки/индикаторы;
- `layers/text-slots.svg` — независимые текстовые слоты для live-данных.

`manifest.json` содержит порядок слоёв, safe areas, токены стиля и соответствие слоёв компонентам SwiftUI. SVG-слои намеренно оставлены отдельными, чтобы их можно было импортировать и редактировать по одному.
