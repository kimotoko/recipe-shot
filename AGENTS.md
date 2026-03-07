# Repository instructions

## Project overview

This project is a Next.js App Router MVP for creating shopping lists from recipe images.

Users will:

1. Upload a recipe screenshot or photo
2. Review and edit extracted ingredients
3. Enter target servings
4. Generate a shopping list
5. Save results in localStorage

## MVP constraints

- Use localStorage only
- Do not introduce a database
- Do not store uploaded images
- Save only structured extraction results and shopping lists
- Prioritize MVP speed and simple UX
- Build the app so it works well on mobile

## Tech stack

- Next.js App Router
- TypeScript
- MUI
- localStorage
- No backend persistence for MVP

## Architecture rules

- Keep localStorage access inside dedicated storage utility modules
- Keep recipe scaling logic in pure utility functions
- Keep formatting logic in separate pure utility functions
- Prefer small, focused components
- Prefer client components only where browser APIs are required
- Do not introduce global state libraries unless clearly needed
- Avoid unnecessary abstractions

## UX rules

- Labels and user-facing text should be in Japanese
- Layout should be simple and practical
- Forms should be easy to understand
- Users must be able to manually correct extracted results
- Mobile readability matters

## Delivery rules

- Implement the simplest version that works
- Avoid speculative features
- Do not add dependencies unless clearly necessary
- Before large changes, inspect relevant files first
- After meaningful changes, run:
  1. npm run lint
  2. npm run build
- If a command fails, fix the root cause before moving on

## Current product scope

The current scope is:

- Home page with image upload UI
- Dummy extraction flow first
- Edit extracted recipe data
- Scale ingredients by servings
- Generate shopping list
- Save and read history from localStorage

AI extraction can be added later. For now, prioritize the full app flow with dummy data and clean structure.
