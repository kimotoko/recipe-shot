---
name: debug-build-fix
description: Use this when lint, typecheck, or build fails. Use it for diagnosing the narrowest root cause, applying minimal fixes, and re-running verification commands until the repository is clean.
---

# Goal

Fix build and lint failures with minimal, high-confidence changes.

# Workflow

1. Reproduce the failure
2. Identify the first real root-cause error
3. Fix the smallest number of files possible
4. Re-run the same command
5. Only move to secondary errors after the first is resolved

# Rules

- Do not refactor unrelated code
- Do not silence errors unless that matches project conventions
- Preserve existing patterns unless they directly cause the failure
- Report the command run and the files changed
- Prefer minimal fixes over broad rewrites
