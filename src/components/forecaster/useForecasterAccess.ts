"use client";

import { useEffect, useState } from "react";
import type { AccessContext } from "@/lib/forecaster/types";

/**
 * Last access seen in this tab, so the menu does not blink while a page re-checks it.
 * Display only: every page and API still authorises on the server. Set in effects,
 * never during server rendering, and cleared at sign-in.
 */
let remembered: AccessContext | null = null;

export function rememberForecasterAccess(access: AccessContext | null): void {
  remembered = access;
}

export function useForecasterAccess(enabled: boolean): AccessContext | null {
  const [access, setAccess] = useState<AccessContext | null>(() => remembered);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const update = (context: AccessContext | null) => {
      if (cancelled) return;
      rememberForecasterAccess(context);
      setAccess(context);
    };
    fetch("/api/forecaster/access")
      .then(async (res) => (res.ok ? ((await res.json()) as AccessContext) : null))
      .then(update)
      .catch(() => update(null));
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return access;
}
