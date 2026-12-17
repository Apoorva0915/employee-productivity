export function SessionActions({
  onSignOut,
  busy = false,
}: {
  onSignOut: () => void | Promise<void>;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      className="secondary"
      data-testid="shell-sign-out"
      disabled={busy}
      onClick={() => {
        void onSignOut();
      }}
    >
      Sign out
    </button>
  );
}
