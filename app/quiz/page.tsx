"use client";

import { useState } from "react";
import { QUESTIONS } from "@/lib/questions";

type Answers = Record<string, string>;

export default function QuizPage() {
  const [answers, setAnswers] = useState<Answers>({});
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "analyzing" | "sending" | "done" | "error">("idle");
  const [result, setResult] = useState<null | {
    triangle: { archetype: string; count: number; evidence: string }[];
    summary: string;
  }>(null);
  const [error, setError] = useState<string | null>(null);

  const EMAIL_ENABLED = false;

  const filled = QUESTIONS.filter((q) => (answers[q.id] || "").trim().length > 20).length;
  const progress = Math.round((filled / QUESTIONS.length) * 100);
  const canSubmit =
    filled === QUESTIONS.length && (!EMAIL_ENABLED || /.+@.+\..+/.test(email));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("analyzing");
    try {
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      if (!analyzeRes.ok) throw new Error(await analyzeRes.text());
      const analysis = await analyzeRes.json();
      setResult(analysis);

      if (EMAIL_ENABLED) {
        setStatus("sending");
        const sendRes = await fetch("/api/send", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, name, analysis, answers }),
        });
        if (!sendRes.ok) throw new Error(await sendRes.text());
      }
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus("error");
    }
  }

  if (result && status === "done") {
    return (
      <main className="container">
        <h1>Your archetype triangle</h1>
        {EMAIL_ENABLED && <p className="muted">A copy has been sent to {email}.</p>}
        <div className="triangle">
          {result.triangle.map((t, i) => (
            <div key={t.archetype} className={`arch-card ${i === 0 ? "dominant" : ""}`}>
              <div className="rank">
                {i === 0 ? "Dominant core" : i === 1 ? "Second pillar" : "Third influence"}
              </div>
              <div className="name">{t.archetype}</div>
              <p>{t.evidence}</p>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>What this means</h2>
          <p>{result.summary}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <h1>Seven questions.</h1>
      <p className="muted">
        Answer in your own words — a couple of sentences each is enough. Be honest,
        not aspirational. The hints are just there if you get stuck.
      </p>

      <div className="progress">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <div className="step-label">
        {filled} of {QUESTIONS.length} answered
      </div>

      <form onSubmit={handleSubmit}>
        {QUESTIONS.map((q, i) => (
          <div key={q.id} className="card">
            <label htmlFor={q.id}>
              {i + 1}. {q.prompt}
            </label>
            <div className="hint">Hint: {q.hint}</div>
            <textarea
              id={q.id}
              value={answers[q.id] || ""}
              onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
              placeholder="Take your time…"
            />
          </div>
        ))}

        {EMAIL_ENABLED && (
        <div className="card">
          <h2>Where should we send your results?</h2>
          <p className="muted">
            You&apos;ll get your full archetype triangle by email, plus the reasoning
            behind each pick.
          </p>
          <label htmlFor="name">Your name (optional)</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First name is fine"
            style={{ marginBottom: 12 }}
          />
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        )}

        <button type="submit" disabled={!canSubmit || status !== "idle"} className="btn-accent">
          {status === "idle" && "Reveal my archetype"}
          {status === "analyzing" && "Analyzing your answers…"}
          {status === "sending" && "Sending your results…"}
          {status === "error" && "Try again"}
        </button>

        {error && (
          <p style={{ color: "#b00", marginTop: 12 }}>
            Something went wrong: {error}
          </p>
        )}
      </form>
    </main>
  );
}
