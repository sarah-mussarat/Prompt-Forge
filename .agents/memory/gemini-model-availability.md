---
name: Gemini model availability
description: Why PromptForge uses a current Gemini model instead of the originally requested retired model.
---

PromptForge uses `gemini-2.5-flash` at the user's direction. On October 14, 2026, generation returned HTTP 404 stating the model is no longer available to new users; the app therefore returned its built-in fallback. Google's deprecation page lists October 16, 2026 as the shutdown date, while the API error recommends `gemini-3.8-flash`.

**Why:** The user explicitly requested `gemini-2.5-flash` after the original `gemini-2.0-flash` model was shut down. Preserve that choice unless the user asks to switch.

**How to apply:** The API may list a model that is not available for generation to new users. Verify a real generation request and API status before considering the model operational; ask before replacing the user's requested model.
