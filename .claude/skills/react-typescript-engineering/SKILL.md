---
name: react-typescript-engineering
description: "Implements reliable React and TypeScript code using typed domain models, composable components, hooks, forms, and maintainable error handling. Use when building or refactoring Luminate frontend features in React/TypeScript."
---

# React and TypeScript engineering

## Implementation rules
- Use strict TypeScript. Avoid `any`; use `unknown` at untrusted boundaries and narrow with runtime schemas.
- Keep components focused; extract reusable behavior into hooks/services only when ownership is clear.
- Avoid effects for values that can be derived during render. Effects synchronize with external systems, not internal state chains.
- Use stable keys and immutable updates. Do not mutate question/attempt objects in React state.
- Memoize only when measured or when referential stability is necessary.
- Keep controlled inputs reliable and debounced persistence explicit.
- Model discriminated unions for MCQ, multi-select, SAQ, media, and attempt states.
- Handle loading/error/empty states and cancellation/stale async results.
- Use semantic HTML before ARIA; prefer native buttons, inputs, dialogs, and forms.

## Luminate-specific patterns
- Keep question/session engines independent of React.
- Keep attempt snapshots immutable after completion except for explicit self-assessment fields.
- Avoid storing both selected answer and derived correctness as independent mutable values.
- Timer updates should not rerender the entire question tree every second; isolate timer state.
- Ensure `useEffect` cleanup for listeners, workers, timers, and object URLs.

## Done criteria
Build passes strict type checking; relevant unit/integration tests pass; no unhandled promise rejections or console errors; keyboard and screen reader behavior are reviewed.
