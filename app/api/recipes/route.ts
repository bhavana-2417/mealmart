import { NextResponse } from "next/server";
import { createDemoRecipes, validateRecipeRequest, validateRecipes } from "@/lib/recipes";

export const runtime = "nodejs";

function readOutputText(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const response = data as { output_text?: unknown; output?: unknown };
  if (typeof response.output_text === "string") return response.output_text;
  if (!Array.isArray(response.output)) return null;
  const chunks: string[] = [];
  for (const item of response.output) {
    if (!item || typeof item !== "object" || !Array.isArray((item as { content?: unknown }).content)) continue;
    for (const content of (item as { content: unknown[] }).content) {
      if (content && typeof content === "object" && (content as { type?: unknown }).type === "output_text" && typeof (content as { text?: unknown }).text === "string") chunks.push((content as { text: string }).text);
    }
  }
  return chunks.join("\n") || null;
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Please send recipe preferences in a valid format." }, { status: 400 }); }
  const input = validateRecipeRequest(body);
  if (!input) return NextResponse.json({ error: "Add at least one ingredient and check your recipe preferences." }, { status: 400 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ recipes: createDemoRecipes(input), source: "demo", message: "Demo mode is active. Add an OpenAI API key to generate recipes with AI." });

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-sol",
        instructions: "You are MealMart's practical recipe assistant. Create two distinct, safe, achievable recipes using the ingredients and preferences supplied. Respect the dietary preference; never suggest meat for vegetarian or vegan requests, and clearly cook animal proteins thoroughly. Do not claim allergens are absent. Return only a JSON object with a recipes array. Each recipe must have name, description, cuisine, prepMinutes (integer), cookMinutes (integer), servings (integer), imageQuery (short generic food-photo search phrase, no branded names), ingredients (array of {name, quantity}), steps (array of clear strings), substitutions (array of {missing, replacement}). Keep steps concise and include quantities for every ingredient. Do not exceed requested total cooking time if feasible; otherwise explain timing in description.",
        input: JSON.stringify(input),
        max_output_tokens: 2200,
      }),
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) return NextResponse.json({ error: "The AI service rejected the configured API key. Check OPENAI_API_KEY on the server." }, { status: 502 });
      if (response.status === 429) return NextResponse.json({ error: "The AI service is busy or its quota is unavailable. Please try again shortly." }, { status: 503 });
      return NextResponse.json({ error: "The AI recipe service is temporarily unavailable. Please try again." }, { status: 502 });
    }
    const data: unknown = await response.json();
    const raw = readOutputText(data);
    if (!raw) return NextResponse.json({ error: "The AI returned an empty response. Please regenerate your recipes." }, { status: 502 });
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { return NextResponse.json({ error: "The AI response was not valid recipe data. Please regenerate." }, { status: 502 }); }
    const candidate = parsed && typeof parsed === "object" && "recipes" in parsed ? (parsed as { recipes: unknown }).recipes : null;
    const recipes = validateRecipes(candidate, input.servings);
    if (!recipes) return NextResponse.json({ error: "The AI response did not contain complete recipes. Please regenerate." }, { status: 502 });
    return NextResponse.json({ recipes, source: "ai" });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json({ error: timedOut ? "Recipe generation took too long. Please try again." : "Could not reach the AI recipe service. Check your connection and try again." }, { status: 502 });
  }
}
