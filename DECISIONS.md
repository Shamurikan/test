# Luminate Decision Log

Use this file to record durable architectural/product decisions. Each entry: date, decision, context, alternatives, consequences, migration impact, evidence, review trigger.

## Initial principles
- Current exam profile data is versioned and sourced; never hard-code all Steps to Step 1 rules.
- Original question bank data is immutable after import; normalization and reviewed edits are separate layers.
- The exam engine is deterministic and framework-independent.
- Browser IndexedDB does not equal cloud synchronization.
- iOS support is a tested capability matrix, not a blanket promise.
- Exam content screen uses behaviorally familiar patterns with original Luminate assets and branding.
