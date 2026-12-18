---
trigger: always_on
---

# Testing & Documentation After Code Changes

Every source code change in this project is not complete until the corresponding tests are added/updated and the affected docs are synced.

## Requirements

1. **Unit tests** for every new or changed behavior (functions, components, actions, lib utilities), following the workflow in the `testing-and-documentation` skill (`.qoder/skills/testing-and-documentation/SKILL.md`):
   - Test files: `<name>.test.ts` / `<name>.test.tsx` placed next to the source file
   - Mock external dependencies (Prisma, fetch, next-auth) with `vi.mock`
   - Run `npx vitest run`; all tests must pass before reporting completion; never delete test cases to dodge failures
2. **Documentation sync**:
   - Check `docs/` (auth.md, goals.md, other-features.md, release.md, translator.md) and `README.md` for content affected by the change
   - Update affected docs to match the new code; create `docs/<module>.md` when a new module has no doc yet
   - Remove outdated statements; never write content not backed by the actual code

## Exceptions

- Changes with no behavior impact (typo-only, formatting-only, config/dependency bumps) require no new tests, but still run existing tests to confirm green
- The user may explicitly ask to skip tests/docs for a single change; otherwise the requirements always apply

## Notes

- Detailed steps live in the `testing-and-documentation` skill; follow it
- Comments in generated test files must follow the English-comments rule
