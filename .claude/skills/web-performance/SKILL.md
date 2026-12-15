---
name: web-performance
description: "Optimizes Luminate load time, exam-screen responsiveness, media rendering, database access, analytics queries, and offline performance without compromising exam accuracy. Use when profiling or resolving performance bottlenecks."
---

# Web performance

## Measure first
Collect Core Web Vitals and browser performance traces. Identify whether delay is JS startup, rendering, layout, media decode, IndexedDB, import parsing, charting, or network delivery. Do not optimize based on guesswork.

## Priorities
- Keep initial app shell small; lazy-load analytics, help, and non-exam tools.
- Ensure active question and media are ready before interaction.
- Virtualize long bank lists and question review lists when needed.
- Parse large imports in a worker or incremental process; surface progress and cancellation.
- Store large media as Blobs in IndexedDB rather than huge base64 strings when possible.
- Avoid a global rerender every second for the timer; isolate updates.
- Debounce search; index normalized topic/tags for large banks.
- Cache static shell; version and clean caches safely.
- Avoid layout shifts and large synchronous work during exam navigation.

## Performance budgets
Set explicit budgets from measured target devices. Optimize the low-end supported iPhone/iPad path, not only a high-end desktop. Record before/after results.

## Guardrails
Never trade answer-state reliability, timer correctness, data integrity, or accessibility for a speed gain. Avoid premature memoization and unnecessary dependencies.
