"use client";

import { useState, useEffect, useCallback } from "react";

import { loadMediabunny, type MediabunnyImport } from "@/lib/mediabunny-loader";

type Status = "idle" | "loading" | "ready" | "error";

export function useMediabunny() {
  const [module, setModule] = useState<MediabunnyImport | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const load = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const mediabunny = await loadMediabunny();

      setModule(mediabunny);
      setStatus("ready");
      return mediabunny;
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error(String(err));
      setError(normalized);
      setStatus("error");
      throw normalized;
    }
  }, []);

  useEffect(() => {
    load().catch(() => {
      return null;
    });
  }, [load]);

  return {
    mediabunny: module,
    status,
    error,
    loading: status === "loading",
    ready: status === "ready" && !!module,
    reload: load,
  };
}
