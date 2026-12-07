# Pixel Stockholm

First themed watchface concept for Times Frame.

## Visual direction

- Pixel-art Stockholm skyline with a recognizable City Hall silhouette.
- Deep navy evening background with cyan, amber, and mint lights.
- Small cat silhouette on a rooftop.
- Weather and market cards remain readable above the decorative scene.

## Planned animation layers

- Skyline windows: slow independent blink cycle.
- Water reflection: subtle two-frame shimmer.
- Cat tail: 4–6 frame loop, deliberately slow and unobtrusive.
- Weather effects: separate rain/snow layers selected by the weather state.

## Safety constraints

- Animation must not cover the time, network, NAS, or market data.
- Each element asset must remain within the Times Frame bundle rules.
- The first upload will be a separate local watchface and will not select itself automatically.

## Device compatibility status

The cat-tail sprite is currently a design and preview asset. The verified LAN
bundle rules accept JPEG/WebP for the dial background and JPEG/WebP/PNG for
element slots, but reject GIF files. The sprite is therefore not attached to a
device payload as an animation yet; doing so could upload only a static first
frame or an unsupported asset. The next implementation step is to identify and
validate the Times Frame native animated `.bin` format or a supported image
widget/`disp` that can render multiple frames.
