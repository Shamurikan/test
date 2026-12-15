---
name: interaction-design
description: "Designs predictable, low-friction interactions, state transitions, feedback, keyboard shortcuts, and error recovery for Luminate. Use when implementing controls, dialogs, question navigation, settings, and exam lifecycle behavior."
---

# Interaction design

## Method
1. Identify the control's user intent and its state transition.
2. Define idle, hover, focus, pressed, selected, disabled, loading, success, and error states as relevant.
3. Define keyboard, pointer, touch, screen-reader, and reduced-motion behavior.
4. Decide whether the action is reversible. Add confirmation only for destructive or irreversible actions.
5. Ensure state is visible without relying on color or motion alone.
6. Test double clicks, repeated taps, stale data, network loss, tab suspension, and browser back behavior.

## Luminate-specific patterns
- Separate answer selection from answer submission; the visual state must communicate both.
- Mark-for-review is a toggle independent of correctness/answered state.
- In exam mode, do not reveal grading feedback until the configured block/attempt review phase.
- Timer actions must use one authoritative clock/session state; never decrement a timer in a component render loop.
- Use explicit confirmation before closing a block if it locks that block.
- Autosave quietly. Surface errors without interrupting the active test unless data loss is imminent.
- Keep settings outside the question flow where possible; do not allow accidental navigation away from a timed block.

## Motion
- Use subtle transitions for drawers, menus, selection, and dialogs only.
- Avoid animated timers, pulsing controls, celebratory effects, or motion that can distract during a test.
- Respect `prefers-reduced-motion` and expose no essential information solely through animation.

## Verification
Create interaction tests for every nontrivial state transition. Ensure the control's accessible name and keyboard behavior match its visible purpose.
