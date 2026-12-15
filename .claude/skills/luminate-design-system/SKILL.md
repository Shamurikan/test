---
name: luminate-design-system
description: "Creates and maintains Luminate visual foundations: typography, layout, color, spacing, surfaces, controls, iconography, themes, and reusable UI tokens. Use when establishing or modifying the product-wide design system."
---

# Luminate design system

## Brand direction
Use the user's supplied monochrome crescent/striped-disc mark as the product identity. Design should feel calm, precise, clinical, and understated. The exam screen should prioritize fidelity to the public examinee workflow over the marketing/home interface.

## System rules
- Create semantic tokens for backgrounds, surfaces, text, muted text, borders, focus, selected, correct, incorrect, warning, and destructive states.
- Support light, dark, and system themes. Use semantic tokens rather than hard-coded colors in components.
- Ensure every semantic state passes contrast requirements in both themes.
- Define spacing, radius, typography, shadows, border, and sizing scales once.
- Use consistent icon stroke/weight and original icon assets. Avoid mixing emoji with UI icons.
- Establish tokens for compact exam controls separately from spacious library/dashboard layouts.
- Use fluid type and content widths; define explicit breakpoints rather than device-name-only assumptions.

## Component inventory
Buttons, icon buttons, form controls, segmented controls, tooltips, dropdowns, dialogs, toast/alerts, progress, timers, question navigator, answer options, toolbar tools, media frames, report charts, file/folder rows, empty/error/loading states.

## Quality rules
- Avoid gradients, glassmorphism, heavy shadows, oversized empty areas, and decorative surfaces inside the active exam.
- Make selected/focus/disabled states visibly distinct and accessible.
- Do not use color alone to represent question status or correctness.
- Keep both themes visually intentional; dark mode is not simply inverted white backgrounds.
- Provide design tokens and a component reference page/storybook when the stack supports it.

## Deliverables
`design/tokens`, reusable component styles, theme tests, and visual samples at desktop/tablet/mobile sizes.

## Supplied design references

Use [design-tokens.css](reference-assets/design-tokens.css) as the baseline token reference and preserve the [original Luminate icon](reference-assets/luminate-icon-original.png). Reconcile tokens with the product spec and current implementation; do not blindly overwrite working user styling.
