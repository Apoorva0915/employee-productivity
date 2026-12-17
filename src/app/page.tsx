import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <h1>Employee Productivity Assistant</h1>
      <p>POC for tasks, reminders, and AI-powered summaries.</p>
      <p>
        <Link href="/login">Sign in</Link> or <Link href="/register">Register</Link>
      </p>
      <p>
        <Link href="/tasks">Go to tasks</Link>
      </p>
    </main>
  );
}