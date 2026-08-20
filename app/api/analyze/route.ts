import { NextResponse } from "next/server";
import OpenAI from "openai";
import { QUESTIONS, ARCHETYPES } from "@/lib/questions";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = "openai/gpt-oss-120b";

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not set");
  }
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1",
  });
}

const ANALYSIS_SYSTEM_PROMPT = `You are a brand archetype analyst trained in the 12 classic Jungian archetypes:
${ARCHETYPES.join(", ")}.

You will receive a person's answers to seven open-ended questions about their everyday life
(how they handle challenge, what they value, how they treat people, who they admire, etc.).

Your job:
1. Read each answer as evidence, not as multiple choice.
2. Score each of the 12 archetypes from 0-10 based on how strongly the evidence in their
   answers supports it. Be specific — cite which answer(s) support each score.
3. Rank all 12 by score. Return the top 3 as the person's "triangle" — dominant, secondary, tertiary.
   If two archetypes are within 1 point of each other, prefer the one with more direct,
   concrete evidence over the one with more abstract/inferred evidence.
4. For each of the 3, give one short sentence of evidence quoting or paraphrasing what
   in their answers pointed to it. Be specific to what they actually wrote.

Be honest and grounded. Do not flatter. If an archetype barely shows up, do not force it.
Do NOT write a summary paragraph in this response — only the ranked triangle.

Respond ONLY with valid JSON in exactly this shape:
{
  "triangle": [
    { "archetype": "Sage", "count": 9, "evidence": "…" },
    { "archetype": "Caregiver", "count": 7, "evidence": "…" },
    { "archetype": "Everyman", "count": 5, "evidence": "…" }
  ]
}`;

const SUMMARY_SYSTEM_PROMPT = `You are a warm, insightful writer producing a short personal reflection
for someone who has just been given their brand archetype triangle (dominant, secondary, tertiary).

You will receive:
- Their triangle (three archetypes with a short piece of evidence for each, drawn from their own words).
- Their original seven answers to open-ended life questions, for extra texture.

Write a summary paragraph that:
- OPENS with something SPECIFIC to what they wrote. Never open with a generic trait statement
  like "You are driven by a deep need to…" or "You have a strong desire to…". Anchor the first
  sentence in an actual moment, phrase, or detail from their answers.
- Names the TENSION or INTERPLAY between their three archetypes — how one pulls against or
  reinforces another in their specific behavior. Be concrete, not abstract.
- Ends with one sentence that reframes something about them they likely haven't consciously named
  before — a small revelation, not a summary. Not "so you are X" — more like "what you may not
  have noticed is…".
- Addresses them directly ("you", not "the user" or "this person").
- 4-6 sentences total. No headings, no bullets, no lists — a single flowing paragraph.
- Warm and grounded. No flattery. No horoscope voice.

Respond ONLY with valid JSON in exactly this shape:
{
  "summary": "…"
}`;

type TriangleItem = { archetype: string; count: number; evidence: string };

async function runAnalysis(formattedAnswers: string): Promise<TriangleItem[]> {
  const completion = await getGroqClient().chat.completions.create({
    model: MODEL,
    temperature: 0,
    seed: 42,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
      { role: "user", content: formattedAnswers },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty response from analysis call");

  let parsed: { triangle?: TriangleItem[] };
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Analysis call returned invalid JSON");
  }

  if (
    !parsed.triangle ||
    !Array.isArray(parsed.triangle) ||
    parsed.triangle.length < 3
  ) {
    throw new Error("Analysis call returned invalid triangle");
  }

  return parsed.triangle.slice(0, 3);
}

async function runSummary(
  triangle: TriangleItem[],
  formattedAnswers: string,
): Promise<string> {
  const userContent = `Their archetype triangle:
${JSON.stringify(triangle, null, 2)}

Their original seven answers:
${formattedAnswers}`;

  const completion = await getGroqClient().chat.completions.create({
    model: MODEL,
    temperature: 0.75,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SUMMARY_SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty response from summary call");

  let parsed: { summary?: string };
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Summary call returned invalid JSON");
  }

  if (!parsed.summary || typeof parsed.summary !== "string") {
    throw new Error("Summary call returned no summary text");
  }

  return parsed.summary.trim();
}

export async function POST(req: Request) {
  try {
    const { answers } = (await req.json()) as { answers: Record<string, string> };

    if (!answers || typeof answers !== "object") {
      return NextResponse.json({ error: "Missing answers" }, { status: 400 });
    }

    const formatted = QUESTIONS.map((q, i) => {
      const a = (answers[q.id] || "").trim();
      return `Q${i + 1}. ${q.prompt}\nA: ${a || "(no answer)"}`;
    }).join("\n\n");

    const triangle = await runAnalysis(formatted);
    const summary = await runSummary(triangle, formatted);

    return NextResponse.json({ triangle, summary });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
