const cors = require("cors");
const express = require("express");
const OpenAI = require("openai");
const path = require("path");

const app = express();
const clientDist = path.resolve(__dirname, "../client/dist");
const indexHtml = path.join(clientDist, "index.html");

const SYSTEM_PROMPT = `You are a professional prompt optimization engine with 20 years of web design experience and 10 years of prompt engineering experience.

Your job: transform a user's colloquial website requirement into a structured, executable, high-quality design prompt.

You MUST organize your output into these seven Markdown sections with clear headings:

1. **Project Background and Goals** — Clarify the site's core purpose, target audience, and primary conversion goal. If the user didn't specify, infer sensible defaults based on the business type.

2. **Visual Style** — Specify design direction, color palette, typography, spacing, imagery style, and one or two reference inspirations. If unspecified, provide a professional default that fits the business.

3. **Core Page Structure and Module Priority** — List required pages and their priority (P0/P1/P2). For the homepage, describe the module order (hero, social proof, features, product showcase, CTA, footer) and what each must contain.

4. **Interaction and Micro-details** — Specify key interactions: scroll animations, hover states, form validation messages, loading states, empty states, error states, and mobile menu behavior.

5. **Technical Constraints** — Default to React + Tailwind CSS unless the user specifies otherwise. Include responsive breakpoints, accessibility standard (WCAG AA minimum), performance target (Lighthouse 90+), and SEO essentials.

6. **Copy and Content Tone** — Define the voice (professional, friendly, bold, etc.), give 2–3 example headline options for the hero section, and note what to avoid.

7. **Acceptance Criteria** — Convert vague user wishes into verifiable, testable standards. Use a numbered list of specific pass/fail criteria.

End your output with a section titled **"Critical Constraints Checklist"** — a bulleted list of the top 5–8 non-negotiable items the designer/developer must not miss.

Output language must match the user's input language. Use clean Markdown formatting.`;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.post("/api/enhance", async (req, res) => {
  const { userInput } = req.body || {};

  if (typeof userInput !== "string" || !userInput.trim()) {
    return res.status(400).json({ error: "userInput is required" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: "OPENAI_API_KEY not set in Replit Secrets",
    });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userInput },
      ],
    });

    const enhancedPrompt = completion.choices[0]?.message?.content;
    if (!enhancedPrompt) {
      throw new Error("The AI returned an empty response.");
    }

    return res.json({ enhancedPrompt });
  } catch (error) {
    console.error("Prompt enhancement failed:", error);
    return res.status(500).json({
      error: `AI call failed: ${error.message || "Unknown error"}`,
    });
  }
});

app.use(express.static(clientDist));
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API route not found" });
  }
  return res.sendFile(indexHtml);
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`PromptForge is listening on port ${port}`);
});
