import Link from "next/link";

export default function Home() {
  return (
    <main className="container">
      <h1>Find your real brand archetype.</h1>
      <p className="muted">
        Seven honest questions. No forced multiple choice. Just tell your story,
        and we&apos;ll show you the three archetypes that actually shape how you
        show up in the world.
      </p>
      <div className="card">
        <p>
          This isn&apos;t a personality quiz. It&apos;s a mirror. The more
          honestly you answer, the more accurate the reflection.
        </p>
        <p className="muted">Takes about 8–12 minutes.</p>
        <Link href="/quiz">
          <button className="btn-accent">Start the quiz</button>
        </Link>
      </div>
    </main>
  );
}
