"use client";

import { useEffect, useState } from "react";
import type { AccessContext } from "@/lib/forecaster/types";

export function useForecasterAccess(enabled: boolean): AccessContext | null {
  const [access, setAccess] = useState<AccessContext | null>(null);

  useEffect(() => {
    if (!enabled) {
      setAccess(null);
      return;
    }
    let cancelled = false;
    fetch("/api/forecaster/access")
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as AccessContext;
      })
      .then((context) => {
        if (!cancelled) setAccess(context);
      })
      .catch(() => {
        if (!cancelled) setAccess(null);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return access;
}
