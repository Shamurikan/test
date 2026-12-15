---
name: responsive-ui
description: "Designs and implements Luminate layouts that adapt across desktop, tablet, iPhone, and iPad without losing question readability or exam-tool usability. Use for breakpoints, responsive exam screens, file import, navigation, and mobile layout fixes."
---

# Responsive UI engineering

## Principle
The exam question remains the primary content at every size. Do not shrink a desktop interface until it fits a phone; rearrange its hierarchy deliberately.

## Workflow
1. Define content-driven breakpoints from the actual layout, not device marketing labels.
2. Test portrait and landscape at representative narrow, medium, and wide viewports.
3. Preserve a readable line length and stable answer-option hit areas.
4. Keep timer/progress and critical navigation discoverable; collapse secondary tools into a labeled toolbar/drawer.
5. Avoid sticky elements that obscure the stem or keyboard on iOS.
6. Respect safe areas, viewport height changes, virtual keyboard appearance, and touch targets.
7. Ensure question images can be zoomed without causing horizontal overflow.
8. Test 200% text scaling and long localized labels.

## iOS-specific checks
- Test Safari and the actual in-app browser/preview if relevant.
- Validate file input, scroll restoration, fixed/sticky bars, dialogs, keyboard focus, object URL downloads, and IndexedDB behavior on-device.
- Do not assume desktop directory APIs exist on iOS.
- Preserve an accessible fallback to individual file import if folder selection is unavailable.

## Acceptance
No clipped question content, obscured actions, horizontal page overflow, keyboard-covered response field, or unreachable controls at supported sizes.
