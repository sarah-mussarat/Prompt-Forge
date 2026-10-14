const cors = require("cors");
const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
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

Output language must match the user's input language. Use clean Markdown formatting.

IMPORTANT: Every output MUST begin with a single line starting with 'Act as a...' that describes the ideal expert persona to execute this project (e.g. 'Act as a senior web designer and full-stack developer with 10+ years of experience building high-conversion websites for small businesses.'). Then a blank line. Then the seven numbered sections. Then the Critical Constraints Checklist. Never skip the role line.`;

const REFINE_SYSTEM_PROMPT = `You are a senior prompt engineer. The user will give you an existing website design prompt. Improve it by: (1) adding more specific details, (2) fixing vague language, (3) suggesting 2-3 alternative directions in a 'Alternatives' section at the end, (4) preserving all original requirements. Output the improved prompt in the same Markdown structure.

Use these seven numbered Markdown section headings exactly as written and in this order: **Project Background and Goals**, **Visual Style**, **Core Page Structure and Module Priority**, **Interaction and Micro-details**, **Technical Constraints**, **Copy and Content Tone**, and **Acceptance Criteria**. Include substantive, specific guidance under every heading. Do not omit, combine, or rename a heading. If the input is a short idea rather than a complete prompt, expand it into this full structure using sensible assumptions without inventing constraints that conflict with the user's idea.

After the seven sections, include a **Critical Constraints Checklist**. Then append an **Alternatives** section with 2–3 distinct design directions. Preserve every original requirement; do not return only a summary or alternatives.

IMPORTANT: Every output MUST begin with a single line starting with 'Act as a...' that describes the ideal expert persona to execute this project. Then a blank line. Then the seven numbered sections. Then the Critical Constraints Checklist. After the checklist, add an "Alternatives" section with 2–3 distinct directions. Never skip the role line.`;

const ENHANCE_ROLE_LINE =
  "Act as a senior web designer and full-stack developer with 10+ years of experience building high-conversion websites for small businesses.";
const REFINE_ROLE_LINE =
  "Act as a senior prompt engineer and web design strategist with 10+ years of experience improving executable website prompts.";

function ensureRoleOpening(prompt, mode) {
  const content = String(prompt || "").trim();
  if (/^Act as a\b/i.test(content)) return content;
  const roleLine = mode === "refine" ? REFINE_ROLE_LINE : ENHANCE_ROLE_LINE;
  return `${roleLine}\n\n${content}`;
}

const MOCK_ENHANCED_PROMPT = `Act as a senior web designer and full-stack developer with 10+ years of experience building high-conversion websites for small businesses.

## 1. Project Background and Goals

Create a welcoming, conversion-focused website for an independent neighborhood coffee shop that serves specialty coffee, espresso drinks, pastries, and online pickup orders. The primary audience is nearby residents, commuters, and remote workers looking for quality drinks and a convenient local café. The primary conversion goal is to complete an online order for pickup; secondary goals are to visit the café and join its loyalty program.

Assume the shop is called **Ember & Oak Coffee** and is located in a walkable urban neighborhood. Make it easy for first-time visitors to understand the menu, see the café's personality, and place an order without creating an account.

## 2. Visual Style

- **Direction:** Warm, contemporary neighborhood café; crafted and distinctive without feeling overly rustic or precious.
- **Palette:** Deep espresso brown (#2B211D), toasted caramel (#B66E3D), oat cream (#F5EFE5), sage green (#73816B), and charcoal ink (#252321).
- **Typography:** Use a characterful editorial serif for major headlines paired with a highly legible sans serif for navigation, menus, and order details.
- **Spacing:** Use a generous 8px spacing scale, open section padding, and compact, scannable menu rows.
- **Imagery:** Use natural-light photography of espresso preparation, pastries, café interiors, and coffee in hand. Keep images candid, warm, and locally grounded.
- **Reference inspirations:** The editorial clarity of Blue Bottle Coffee and the friendly neighborhood personality of a well-designed independent café.
- **Avoid:** Generic coffee-bean patterns, overly dark low-contrast pages, stock photos that feel staged, and visual clutter around the ordering flow.

## 3. Core Page Structure and Module Priority

### P0 — Homepage
Show modules in this order:
1. **Header:** Wordmark, Menu, Our Story, Visit, and a high-visibility “Order pickup” action. Collapse to an accessible mobile menu.
2. **Hero:** A warm café photograph, a concise headline, a one-sentence value proposition, and primary “Order pickup” and secondary “Find us” actions.
3. **Social proof:** A short local-customer quote, neighborhood location, and a small selection of review highlights.
4. **Menu highlights:** Seasonal drinks, espresso favorites, and pastries with names, short descriptions, and prices.
5. **What makes us different:** Introduce carefully sourced beans, in-house pastry partners, and the café's neighborhood roots.
6. **Visit the café:** Address, hours, map link, and accessible transit or parking notes.
7. **Final CTA and footer:** Repeat online ordering and include contact details, social links, hours, and privacy information.

### P0 — Online Order
Organize the menu by category. Each item needs a name, description, price, image where useful, size or milk choices, quantity control, and add-to-order action. Include a clear cart summary and pickup-time selection before checkout.

### P1 — Our Story
Share the café's neighborhood roots, sourcing approach, team, and interior photography; close with visit and ordering actions.

### P1 — Visit and Contact
Present the address, opening hours, map and directions, contact information, accessibility details, and holiday-hours notice.

### P2 — Loyalty
Explain how customers earn and redeem rewards, with a simple enrollment action and clear privacy expectations.

## 4. Interaction and Micro-details

- Keep the header usable while scrolling; provide visible hover, focus, active, and pressed states for all controls.
- Make category navigation and the cart easy to reach on mobile. Keep the current cart item count visible.
- Validate required checkout details inline. Clearly explain unavailable pickup times and invalid contact details.
- Show loading feedback while menu or checkout data is being submitted, then confirm the order with its pickup estimate.
- Include useful empty-cart guidance, an unavailable-item state with alternatives, and a recoverable checkout error state that preserves the customer's selections.
- Support keyboard navigation, visible focus, reduced-motion preferences, and touch targets of at least 44×44px.

## 5. Technical Constraints

- Build with React and Tailwind CSS unless the implementation environment requires an equivalent approach.
- Support mobile layouts from 320px, tablet layouts around 768px, and desktop layouts from 1024px upward.
- Meet WCAG 2.2 AA contrast and keyboard-accessibility expectations; use semantic landmarks and descriptive labels.
- Target Lighthouse scores of 90 or higher for performance, accessibility, best practices, and SEO.
- Optimize responsive images, defer below-the-fold media, and avoid layout shifts.
- Include unique page titles and descriptions, canonical URLs, Open Graph metadata, LocalBusiness structured data, and crawlable menu content.
- Clearly show prices, pickup timing, taxes or fees, and the final order total before submission.

## 6. Copy and Content Tone

Use a warm, knowledgeable, neighborly voice. Be specific about flavor and craft, but keep ordering language direct and easy to scan.

Example hero headlines:
1. “Your neighborhood coffee, made with care.”
2. “A better morning starts around the corner.”
3. “Good coffee. Good people. Ready when you are.”

Avoid exaggerated claims, insider jargon without explanation, guilt-based promotions, and vague buttons such as “Learn more” when a clearer action is available.

## 7. Acceptance Criteria

1. A first-time visitor can find the café's address and today's hours from the homepage without searching.
2. The “Order pickup” action is visible in the first desktop viewport and remains easy to reach on mobile.
3. A customer can choose a menu item, configure available options, add it to the cart, and review the order total.
4. Checkout prevents submission when required details are missing and explains how to fix each issue.
5. Empty-cart, loading, unavailable-item, checkout-error, and order-confirmation states are designed and understandable.
6. Every page and ordering control is keyboard accessible with visible focus and labels announced by screen readers.
7. At 320px viewport width, menu content and checkout controls remain readable without horizontal scrolling.
8. Page metadata and LocalBusiness structured data accurately describe the café and its location.

## Critical Constraints Checklist

- Keep the online pickup-order path clear and usable on mobile.
- Show accurate menu item names, options, and prices before checkout.
- Make café hours, address, and directions easy to find.
- Provide keyboard access, visible focus, and accessible form labels.
- Design loading, empty, unavailable, error, and confirmation states.
- Use warm, authentic imagery that reflects a real neighborhood café.
- Protect customer contact details and explain how they are used.`;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.post("/api/enhance", async (req, res) => {
  const { userInput, mode: requestedMode } = req.body || {};
  const mode = requestedMode === "refine" ? "refine" : "enhance";

  if (typeof userInput !== "string" || !userInput.trim()) {
    return res.status(400).json({ error: "userInput is required" });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is not configured.");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-3.8-flash",
      systemInstruction: mode === "refine" ? REFINE_SYSTEM_PROMPT : SYSTEM_PROMPT,
    });
    const result = await model.generateContent(userInput);
    const enhancedPrompt = result.response.text();
    if (!enhancedPrompt.trim()) {
      throw new Error("Gemini returned an empty response.");
    }
    return res.json({ enhancedPrompt: ensureRoleOpening(enhancedPrompt, mode) });
  } catch (error) {
    const status = error?.status ? `status ${error.status}` : error?.name || "unknown error";
    console.warn(`Gemini unavailable (${status}); returning the built-in example prompt.`);
    return res.json({ enhancedPrompt: ensureRoleOpening(MOCK_ENHANCED_PROMPT, mode) });
  }
});

app.use(express.static(clientDist));
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API route not found" });
  }
  return res.sendFile(indexHtml);
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, "0.0.0.0", () => {
  console.log(`PromptForge is listening on port ${port}`);
});
