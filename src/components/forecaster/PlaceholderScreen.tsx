"use client";

import Link from "next/link";
import { FeedbackBanner } from "./shared";

export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <div className="stack">
      <header className="page-header">
        <h1>{title}</h1>
      </header>
      <section className="card">
        <FeedbackBanner kind="empty" message={`${title} is not available yet.`} />
        <p>
          <Link className="button secondary" href="/tasks">
            Back to Tasks
          </Link>
        </p>
      </section>
    </div>
  );
}
