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

## Модульные сцены

Backgrounds and image widgets are intentionally separate. The `pixel` and
`cartoon` `background-no-city.png` files contain no Stockholm skyline; the
Stockholm scenes in this directory are independent transparent modules that
can be resized and placed anywhere in the editor.

The iOS-style calendar is rendered by the editor as a live preview module. Its
device rasterization will be added to the validated render pipeline before it
is marked device-ready.

`*-tight.png` variants are deterministic alpha-cropped versions of the
generated scenes. They remove transparent canvas padding while preserving the
original scene assets for reference.

Until that renderer is implemented, the portal intentionally blocks applying
`image` and `calendar` modules to the device. This prevents a background-only
screen from replacing a design while silently dropping its visual modules.
