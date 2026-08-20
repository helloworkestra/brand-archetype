import { NextResponse } from "next/server";
import { Resend } from "resend";
import { QUESTIONS } from "@/lib/questions";

export const runtime = "nodejs";

type Analysis = {
  triangle: { archetype: string; count: number; evidence: string }[];
  summary: string;
};

function buildHtml(name: string, analysis: Analysis, answers: Record<string, string>) {
  const rankLabels = ["Dominant core", "Second pillar", "Third influence"];
  const triangleHtml = analysis.triangle
    .slice(0, 3)
    .map(
      (t, i) => `
      <div style="border:1px solid #e6e0d5;border-radius:12px;padding:18px;margin-bottom:14px;${
        i === 0 ? "border-color:#b8734a;border-width:2px;" : ""
      }">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#6b6459;">${rankLabels[i]}</div>
        <div style="font-size:22px;font-weight:700;margin:4px 0 8px;">${t.archetype}</div>
        <div style="color:#333;">${t.evidence}</div>
      </div>`,
    )
    .join("");

  const answersHtml = QUESTIONS.map(
    (q, i) => `
      <div style="margin-bottom:16px;">
        <div style="font-weight:600;color:#1a1a1a;">${i + 1}. ${q.prompt}</div>
        <div style="color:#555;white-space:pre-wrap;margin-top:4px;">${
          (answers[q.id] || "").replace(/</g, "&lt;")
        }</div>
      </div>`,
  ).join("");

  return `<!doctype html>
<html>
  <body style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;background:#faf7f2;padding:24px;color:#1a1a1a;">
    <div style="max-width:640px;margin:0 auto;background:#fff;border-radius:14px;padding:32px;border:1px solid #e6e0d5;">
      <h1 style="margin:0 0 12px;font-size:26px;">Your brand archetype triangle${name ? `, ${name}` : ""}</h1>
      <p style="color:#6b6459;">Built from your own words, not forced options.</p>
      ${triangleHtml}
      <h2 style="margin:24px 0 12px;font-size:18px;">What this means for you</h2>
      <p style="color:#333;line-height:1.6;">${analysis.summary}</p>
      <hr style="border:none;border-top:1px solid #e6e0d5;margin:28px 0;" />
      <h3 style="font-size:15px;color:#6b6459;">Your answers, for the record</h3>
      ${answersHtml}
    </div>
  </body>
</html>`;
}

export async function POST(req: Request) {
  try {
    const { email, name, analysis, answers } = (await req.json()) as {
      email: string;
      name?: string;
      analysis: Analysis;
      answers: Record<string, string>;
    };

    if (!email || !analysis) {
      return NextResponse.json({ error: "Missing email or analysis" }, { status: 400 });
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "Email delivery is not configured (RESEND_API_KEY missing)" },
        { status: 503 },
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.RESEND_FROM || "Archetype Quiz <onboarding@resend.dev>";
    const html = buildHtml(name || "", analysis, answers || {});

    const { error } = await resend.emails.send({
      from,
      to: email,
      subject: `Your brand archetype: ${analysis.triangle
        .slice(0, 3)
        .map((t) => t.archetype)
        .join(" · ")}`,
      html,
    });

    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
