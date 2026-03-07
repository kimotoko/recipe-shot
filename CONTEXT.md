# Project Context

## What this app does

This is a personal project to help users create shopping lists from recipe images.

The initial input is only an image:

- recipe screenshot
- recipe photo
- social media screenshot
- cookbook photo

The app should eventually:

- extract recipe title
- extract original servings
- extract ingredient names and amounts
- let users edit mistakes
- generate a shopping list for target servings

## MVP policy

For the MVP:

- storage is localStorage only
- uploaded images are not persisted
- DB is not used
- image analysis can be mocked with dummy data first
- the most important thing is the user flow

## Main screens

- `/`
  - image upload
  - start analysis
- `/edit/[id]`
  - edit recipe title
  - edit original servings
  - edit ingredients
- `/shopping/[id]`
  - input target servings
  - generate shopping list
  - save shopping list
- `/history`
  - view saved shopping lists

## Core data structures

### Ingredient

- id
- name
- originalAmountText
- amountValue
- unit
- scalable
- note
- sortOrder

### RecipeExtraction

- id
- title
- originalServings
- ingredients
- createdAt
- updatedAt

### ShoppingItem

- id
- name
- amountText
- checked
- sortOrder

### ShoppingList

- id
- recipeExtractionId
- title
- originalServings
- targetServings
- items
- createdAt
- updatedAt

## Important implementation rules

- localStorage access should be wrapped in utility modules
- browser APIs should only be used in client components or guarded code
- scaling should be implemented in pure functions
- display formatting should be implemented in pure functions
- “少々”, “適量”, “お好みで” should not be scaled
- UI should be simple, clean, and practical
- Japanese labels should be used in forms

## Current development approach

Build in this order:

1. Types
2. localStorage utilities
3. Dummy extraction creation
4. Home page
5. Edit page
6. Shopping page
7. History page
8. Verification with lint and build

## What to avoid

- No database
- No backend persistence
- No image storage
- No large refactors unless necessary
- No premature optimization
- No unnecessary dependencies
