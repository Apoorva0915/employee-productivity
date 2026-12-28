import Link from "next/link";

function Mark() {
  return (
    <svg className="shell-brand-mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path
        d="M8.5 21.5 13.5 15.5l4 3.5 6-8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.5" cy="11" r="2.2" fill="#fff" />
    </svg>
  );
}

export function BrandMark({ href }: { href?: string }) {
  const label = "Productivity Assistant";
  if (href) {
    return (
      <Link href={href} className="shell-brand" data-testid="shell-brand">
        <Mark />
        <span>{label}</span>
      </Link>
    );
  }
  return (
    <span className="shell-brand" data-testid="shell-brand">
      <Mark />
      <span>{label}</span>
    </span>
  );
}
