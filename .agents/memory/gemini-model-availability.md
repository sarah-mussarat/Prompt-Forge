---
name: Gemini model availability
description: Why PromptForge uses a current Gemini model instead of the originally requested retired model.
---

PromptForge uses `gemini-3.8-flash`, which the user selected because live generation worked with their key. `gemini-2.0-flash` was shut down, and `gemini-2.5-flash` returned HTTP 404 stating it is unavailable to new users.

**Why:** The user confirmed `gemini-3.8-flash` is the model that successfully generates prompts with their API key.

**How to apply:** Verify a real generation request after model changes; a model can appear in the API model list while remaining unavailable for generation to a particular account.
