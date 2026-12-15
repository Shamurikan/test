---
name: exam-session-engine
description: "Implements reliable timed exam blocks, question navigation, answer state, review flags, pause/resume, block locking, break handling, and session recovery. Use for the core examination lifecycle or any change to timing and progression rules."
---

# Exam-session engine

## Domain ownership
Keep the exam/session engine framework-independent and deterministic. It owns session state, block state, question order, answers, flags, timing, pause, submit, lock, resume, and finalization. UI components render state but do not decide exam rules.

## State model
Represent at minimum: created, instructions, active_block, paused, block_review, block_submitting, block_locked, break, completed, abandoned/recovered. Model per-question response, answered state, mark-for-review state, time metrics, and confidence independently.

## Timing
- Use a monotonic clock where possible, not render-counting or wall-clock subtraction alone.
- Persist elapsed/remaining time on lifecycle events and periodic checkpoints.
- Handle tab suspension, device sleep, app backgrounding, clock changes, duplicate timers, and reload recovery.
- Define whether time continues during modal/settings interactions according to selected simulation profile.
- On expiry, commit a deterministic state exactly once.

## Block behavior
- Load block profile from versioned exam configuration; do not hard-code Step 1 structure globally.
- Enforce the current-block review restriction and lock-on-close when configured by official exam rules.
- Confirmation must state when a block becomes irreversible.
- Preserve unanswered and marked questions distinctly.
- Prevent returning to a locked block.

## Reliability
Use transaction-like transitions and idempotent submit/finish operations. Protect against double click, stale tabs, concurrent resume, partial writes, and crash recovery. Record an audit timeline for important transitions.

## Acceptance
Test boundary times (0, 1 second remaining, exact expiry), pause/resume, block close, refresh, offline, duplicate actions, stale session version, and multi-tab contention.
