import Link from "next/link";

export default function HomePage() {
  return (
    <main className="home-hero">
      <p className="home-brand">Productivity Assistant</p>
      <h1 className="page-title" style={{ fontSize: "1.35rem", margin: 0 }}>
        Stay on top of work without the noise.
      </h1>
      <p className="home-lead">
        Track tasks, catch overdue reminders, and get concise AI summaries for
        your day and week.
      </p>
      <div className="home-actions">
        <Link href="/login" className="button">
          Sign in
        </Link>
        <Link href="/register" className="button secondary">
          Register
        </Link>
        <Link href="/tasks" className="button secondary">
          Go to tasks
        </Link>
      </div>
    </main>
  );
}
