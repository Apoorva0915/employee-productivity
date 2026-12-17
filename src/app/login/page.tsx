"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/shell";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      if (res.status === 429) {
        setError("Account temporarily locked. Try again later.");
        return;
      }
      setError("Invalid email or password");
      return;
    }
    router.push("/tasks");
  }

  return (
    <AuthShell>
      <h1>Sign in</h1>
      <form onSubmit={onSubmit} className="card">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error ? <p className="banner-error">{error}</p> : null}
        <button type="submit">Sign in</button>
      </form>
      <p>
        <a href="/api/auth/sso/start">Sign in with SSO</a>
      </p>
      <p>
        No account? <Link href="/register">Register</Link>
      </p>
    </AuthShell>
  );
}
