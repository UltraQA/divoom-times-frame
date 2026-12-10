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

The iOS-style calendar is rendered by the editor as a live preview module and
is also rasterized by the device pipeline. It remains a static module on the
device until the next scheduled or manual screen refresh; the live clock and
date continue to use native Divoom items.

`*-tight.png` variants are deterministic alpha-cropped versions of the
generated scenes. They remove transparent canvas padding while preserving the
original scene assets for reference.

The device pipeline reads visible slots from the editor export, rasterizes
Stockholm scenes and the calendar into the final `800×1280` image, and uses a
unique upload filename to avoid stale firmware cache. The portal still keeps
preview and device checks separate and requires backup/readback before apply.
