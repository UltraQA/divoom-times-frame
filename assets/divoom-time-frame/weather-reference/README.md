# Weather reference pack

Шесть прозрачных PNG — визуальные reference assets для SwiftUI preview и
дальнейшей декомпозиции на surface, frame, divider, icon и text slots.

Эти изображения не являются device-ready weather widgets: значения Stockholm,
18°, Partly Cloudy и H 21° / L 13° запечены в PNG. Для Divoom используются
отдельные native/data slots, чтобы температура и состояние погоды обновлялись
без перезаписи статичной карточки.

Соответствие вариантов и SwiftUI style tokens находится в `manifest.json`.
