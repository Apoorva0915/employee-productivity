import type { ReactNode } from "react";

const PATHS: Record<string, ReactNode> = {
  tasks: (
    <>
      <rect x="3" y="3" width="14" height="14" rx="3" />
      <path d="m6.8 10.2 2.2 2.2 4.4-4.8" />
    </>
  ),
  daily: (
    <>
      <circle cx="10" cy="10" r="3.2" />
      <path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7 6 6M14 14l1.3 1.3M4.7 15.3 6 14M14 6l1.3-1.3" />
    </>
  ),
  weekly: (
    <>
      <rect x="3" y="4" width="14" height="13" rx="2.5" />
      <path d="M3 8.2h14M7 2.5v3M13 2.5v3" />
    </>
  ),
  admin: (
    <>
      <path d="M10 2.6 16 5v4.6c0 3.6-2.4 6.3-6 7.8-3.6-1.5-6-4.2-6-7.8V5z" />
      <path d="m7.6 9.9 1.8 1.8 3.2-3.5" />
    </>
  ),
  projects: <path d="M3 6.2c0-1 .8-1.8 1.8-1.8h3l1.8 2h5.6c1 0 1.8.8 1.8 1.8v5.6c0 1-.8 1.8-1.8 1.8H4.8c-1 0-1.8-.8-1.8-1.8z" />,
  tracker: (
    <>
      <path d="M8.5 5h8.3M8.5 10h8.3M8.5 15h8.3" />
      <path d="m3 5 1.1 1.1L6 4M3 10l1.1 1.1L6 9M3 15l1.1 1.1L6 14" />
    </>
  ),
  report: <path d="M3 17h14M5.5 17v-5M10 17V4M14.5 17V8.5" />,
  advisor: (
    <>
      <path d="M7.6 14.2c0-1.6-2.4-2.6-2.4-5.8a4.8 4.8 0 0 1 9.6 0c0 3.2-2.4 4.2-2.4 5.8z" />
      <path d="M8.2 17.2h3.6" />
    </>
  ),
  users: (
    <>
      <circle cx="7.6" cy="7" r="2.8" />
      <path d="M2.6 16.4c.4-3 2.3-4.6 5-4.6s4.6 1.6 5 4.6M13 4.5a2.7 2.7 0 0 1 0 5M14.7 12.2c1.6.6 2.5 2 2.7 4.2" />
    </>
  ),
  audit: (
    <>
      <path d="M3.2 10A6.8 6.8 0 1 0 5.4 5" />
      <path d="M3 3.2v3.3h3.3M10 6.4V10l2.5 1.7" />
    </>
  ),
  menu: <path d="M3 5.5h14M3 10h14M3 14.5h14" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
};

/** Decorative line icon. The label beside it always carries the meaning. */
export function NavIcon({ name }: { name: string }) {
  const path = PATHS[name];
  if (!path) return null;
  return (
    <svg
      className="shell-icon"
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {path}
    </svg>
  );
}
