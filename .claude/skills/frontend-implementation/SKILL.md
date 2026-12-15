---
name: frontend-implementation
description: "Implements approved Luminate screens and components from an existing design specification while preserving visual consistency, behavior, and project conventions. Use when coding UI features after requirements and designs are defined."
---

# Frontend implementation

## Before coding
Read the approved screen specification, design tokens, component inventory, architecture, and existing code. Identify reusable components before adding new ones. Do not invent a new style direction during a feature implementation.

## Build sequence
1. Implement semantic structure and layout.
2. Implement all states: default, loading, empty, selected, disabled, error, offline, and saved.
3. Wire actual state and behavior; do not ship decorative/inert buttons.
4. Add keyboard and focus behavior.
5. Add responsive behavior at defined breakpoints.
6. Add reduced-motion behavior and theme support.
7. Add unit/integration tests for behavior.
8. Capture screenshots or inspect in a real browser when available.

## Code standards
- Reuse tokens and shared components.
- Keep CSS scoped or componentized consistently with the repo.
- Use accessible labels and descriptive errors.
- Do not use arbitrary Unicode symbols as substitutes for consistent icons.
- Avoid brittle DOM selectors, direct HTML injection, and global CSS leakage.
- No placeholder functionality in a production path; clearly label prototypes.

## Finish
List changed files, behaviors implemented, tests run, screenshots/browser checks, and remaining issues. Do not claim visual validation if the browser was not run.
