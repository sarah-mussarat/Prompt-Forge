---
name: Gemini model availability
description: Why PromptForge uses a current Gemini model instead of the originally requested retired model.
---

PromptForge uses `gemini-3.8-flash` because Google shut down `gemini-2.0-flash` on June 1, 2026; the old ID returned HTTP 404. The replacement was verified as available on Gemini's free tier on October 14, 2026.

**Why:** Keeping the retired model would make every live request fail and always return the mock response.

**How to apply:** Before changing the model, verify its current status and free-tier availability in Google's official Gemini API documentation, then test a real generation request.
