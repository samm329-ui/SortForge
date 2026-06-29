"use client";
import { useEffect, useRef } from "react";
import { useOrganizerStore } from "@/store/organizer-store";

export function useBridgeConnection() {
  const setConnected = useOrganizerStore((s) => s.setConnected);
  const setError = useOrganizerStore((s) => s.setError);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("http://localhost:43125/health");
        const data = (await res.json()) as { status?: string };
        setConnected(data.status === "ok");
        setError(null);
      } catch {
        setConnected(false);
        setError("Bridge offline. Start the bridge with: npm run dev:bridge");
      }
    }

    check();
    intervalRef.current = setInterval(check, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [setConnected, setError]);
}
