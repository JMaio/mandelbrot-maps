# Load order

First paint is the fractals. Everything else loads after, ordered by
clicks-to-reach, fading in as it arrives.

| Stage | What | Clicks | Trigger |
|---|---|---|---|
| 0 | Mandelbrot + Julia fractals, interaction (spring/gesture) | 0 | initial bundle |
| 1 | Settings button | 0 (visible) | after first paint |
| 2 | Minimaps + rotation compass, view changer | 0 (visible) | after stage 1 |
| 3 | Settings popover | 1 | idle preload |
| 4 | Info dialog, help / first-time info, coordinates | 2 | idle preload |
| 5 | Tan's theorem cards/dialogs | 3+ | idle preload / on open |

Rules:
- Nothing in stages 1+ may block stage 0 paint (Suspense per component,
  never around the fractals).
- Lazy chunks preload on idle (`requestIdleCallback`) in stage order,
  so by the time the user clicks, they are already local.
- New UI: place it by clicks-to-reach; visible chrome before popovers,
  popovers before dialogs.
