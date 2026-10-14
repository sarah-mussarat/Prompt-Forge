# PromptForge

Forge rough ideas into professional website prompts.

## Setup

1. Create a free Google Gemini API key at [Google AI Studio](https://aistudio.google.com/app/apikey).
2. In Replit, open **Tools → Secrets** and add the key using the name `GEMINI_API_KEY`.
3. Build and start the app:

   ```sh
   npm run build
   npm start
   ```

PromptForge uses Gemini 2.5 Flash on the free tier and has no billing costs. If the key is missing or Gemini cannot complete a request, the app returns its built-in seven-section coffee-shop example instead.
