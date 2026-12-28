import Link from "next/link";
import { BrandMark } from "@/components/shell/BrandMark";

export default function HomePage() {
  return (
    <main className="home-hero">
      <BrandMark />
      <h1>Stay on top of work without the noise.</h1>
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
        <Link href="/tasks" className="button ghost">
          Go to tasks
        </Link>
      </div>
    </main>
  );
}
