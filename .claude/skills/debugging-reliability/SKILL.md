---
name: debugging-reliability
description: "Diagnoses Luminate defects systematically from reproduction to root cause, minimal fix, regression test, and user-safe recovery. Use when the app fails to load, loses data, renders incorrectly, or behaves inconsistently across browsers."
---

# Debugging and reliability

## Incident workflow
1. Reproduce the exact environment and user path. Record app version, URL/origin, browser, device, storage state, and recent changes.
2. Classify: startup/build, data/import, session/timer, rendering, storage, network/deployment, or platform API.
3. Inspect console errors, rejected promises, network requests, storage transactions, and last successful app state.
4. Reduce to a minimal reproduction. Check emitted/bundled output, not only source code.
5. Identify root cause and blast radius. Protect user data before reset/migration.
6. Implement a minimal correction and a regression test that fails on the old defect.
7. Verify in the actual target environment and adjacent supported paths.
8. Document root cause, fix, impacted data, user action required, and remaining risk.

## Startup resilience
Render the core shell before optional APIs or storage initialize. Feature-detect APIs. Bound startup waits with timeouts. Provide safe fallback/manual import. Expose diagnostics without leaking questions, answers, tokens, or personal notes.

## Data incident rules
Never tell a user to clear data/uninstall as a first step. Export/backup first where possible. Do not overwrite a valid cache with an invalid new import. Keep previous versions recoverable.

## Completion
A bug fix is not complete until the failure is reproduced or the limitation is explained, a regression test is added, and the generated build is checked.
