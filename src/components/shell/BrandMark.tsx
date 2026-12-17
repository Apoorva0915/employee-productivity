import Link from "next/link";

export function BrandMark({ href }: { href?: string }) {
  const label = "Productivity Assistant";
  if (href) {
    return (
      <Link href={href} className="shell-brand" data-testid="shell-brand">
        {label}
      </Link>
    );
  }
  return (
    <span className="shell-brand" data-testid="shell-brand">
      {label}
    </span>
  );
}
