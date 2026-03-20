import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { product, tiers, targetAudience, differentiator } = await req.json();
    if (!product?.trim()) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert SaaS pricing strategist and copywriter. Write pricing page copy that reduces friction, handles objections, and drives conversions.`,
        },
        {
          role: "user",
          content: `Write a complete SaaS pricing page copy package:

**Product:** ${product}
**Pricing Tiers:** ${tiers || "Starter ($29/mo), Pro ($79/mo), Enterprise (Custom)"}
**Target Audience:** ${targetAudience || "Small teams, growing businesses, enterprises"}
**Key Differentiator:** ${differentiator || "What makes this product worth the price?"}

Generate ALL of the following:

## 1. Pricing Page Hero
- Section headline
- Supporting subheadline (1-2 sentences)
- Trust statement ("Trusted by X customers")

## 2. Tier-by-Tier Copy

For each tier provide:
- **Tier Name** (make it memorable, not just "Basic")
- **Price + billing period**
- **Value headline** (1 sentence why this tier is worth it)
- **Who it's for** (1-2 sentences)
- **Top 5-7 features** (bullet list)
- **CTA button text**
- **Social proof line** (e.g., "Used by 500+ startups")

## 3. Feature Comparison Table
Markdown table with:
- Feature name
- Tier 1 (included or not + specifics)
- Tier 2 (included or not + specifics)
- Tier 3 (included or not + specifics)

## 4. Pricing Objection Handling
Address these objections in FAQ format:
- "It's too expensive for my budget"
- "We don't need all these features"
- "The free trial isn't enough time"
- "We'll wait for a sale"
- "We already use something similar"

## 5. Enterprise Tier Section
- Headline for custom/enterprise
- What enterprise gets (dedicated support, SLA, custom contracts)
- CTA and next steps

## 6. Money-Back Guarantee / Risk Reversal
A short reassurance statement to reduce purchase anxiety.

## 7. "Most Popular" Badge Recommendation
Which tier should get the badge and why (2-3 sentences of rationale).

## 8. Final CTA Section
- Closing headline
- Primary CTA
- Secondary options (custom, talk to sales)

Write to reduce buyer anxiety at every step. Be specific about pricing and features.`,
        },
      ],
      max_tokens: 1500,
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Pricing page generation failed." }, { status: 500 });
  }
}
