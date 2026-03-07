---
name: next-mvp
description: Use this when implementing or modifying pages, components, routing, and utilities in this Next.js App Router MVP. Use it for small to medium feature work. Do not use it for database or backend persistence work.
---

# Goal

Implement features in this Next.js MVP with minimal, safe changes.

# Project assumptions

- Next.js App Router
- TypeScript
- MUI
- localStorage only
- No database
- No uploaded image persistence

# Rules

- Respect App Router conventions
- Prefer TypeScript-first implementations
- Use MUI for UI elements
- Keep components small and readable
- Avoid adding dependencies unless clearly necessary
- Keep user-facing labels in Japanese
- Prefer utility functions for scaling and formatting logic
- Do not introduce backend persistence
- Do not store uploaded images

# Workflow

1. Inspect relevant files first
2. Identify the smallest viable implementation
3. Edit only the necessary files
4. Keep changes aligned with current project structure
5. Run lint and build after meaningful changes
6. Summarize changed files and remaining caveats

# UI guidance

- Keep spacing generous
- Keep forms easy to understand
- Make the UI practical rather than flashy
- Ensure mobile readability
