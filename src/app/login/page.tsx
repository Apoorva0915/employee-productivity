"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/shell";
import { rememberForecasterAccess } from "@/components/forecaster/useForecasterAccess";

function currentNext(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("next");
}

function withNext(href: string, next: string | null): string {
  if (!next) return href;
  const url = new URL(href, "http://local");
  url.searchParams.set("next", next);
  return `${url.pathname}${url.search}`;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => {
    setNext(currentNext());
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const requested = currentNext();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requested ? { email, password, next: requested } : { email, password }),
    });
    if (!res.ok) {
      if (res.status === 429) {
        setError("Account temporarily locked. Try again later.");
        return;
      }
      setError("Invalid email or password");
      return;
    }
    const body = await res.json().catch(() => ({}));
    rememberForecasterAccess(null);
    router.push(typeof body.landingPath === "string" ? body.landingPath : "/tasks");
  }

  return (
    <AuthShell>
      <header className="page-header">
        <h1>Sign in</h1>
        <p>Continue to your tasks and AI summaries.</p>
      </header>
      <form onSubmit={onSubmit} className="card">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error ? <p className="banner-error">{error}</p> : null}
        <div className="form-actions">
          <button type="submit">Sign in</button>
        </div>
      </form>
      <div className="auth-links">
        <p>
          <a href={withNext("/api/auth/sso/start", next)}>Sign in with SSO</a>
        </p>
        <p>
          No account? <Link href={withNext("/register", next)}>Register</Link>
        </p>
      </div>
    </AuthShell>
  );
}
