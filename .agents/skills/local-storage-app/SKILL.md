---
name: local-storage-app
description: Use this when implementing, modifying, or debugging localStorage-based persistence in this MVP. Use it for storage utility design, serialization, hydration-safe browser logic, and saved history features.
---

# Goal

Implement reliable browser-side persistence for this MVP.

# Rules

- Keep all localStorage access behind utility functions
- Guard browser-only APIs with client-side checks
- Use stable storage keys
- Prefer simple JSON serialization
- Handle JSON parse failure safely by falling back to defaults
- Keep data structures aligned with TypeScript types
- Do not persist image binaries or base64 image data

# Checklist

- Are browser APIs only used in client components or guarded code?
- Are storage keys centralized?
- Is parse failure handled safely?
- Is storage logic separated from UI logic?
- Is the data shape aligned with current app types?
