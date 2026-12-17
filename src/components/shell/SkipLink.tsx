export function SkipLink({ targetId = "main-content" }: { targetId?: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="shell-skip-link"
      data-testid="shell-skip-link"
    >
      Skip to content
    </a>
  );
}
