"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, RefreshCw } from "lucide-react";

export function CopyCheckInLink({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "unavailable">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("unavailable");
    }
  }

  return (
    <div className="grid gap-2">
      <button type="button" className="button button-secondary w-full" onClick={copy}>
        {status === "copied" ? <><Check size={16} aria-hidden="true" /> Copied</> : <><Copy size={16} aria-hidden="true" /> Copy check-in link</>}
      </button>
      <span className="sr-only" role="status">{status === "copied" ? "Check-in link copied." : ""}</span>
      {status === "unavailable" && <p className="text-sm text-muted" role="status">Select the URL above to copy it.</p>}
    </div>
  );
}

export function RefreshAttendance() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") startTransition(() => router.refresh());
    }, 5000);
    return () => window.clearInterval(timer);
  }, [router]);

  return (
    <button type="button" className="button button-secondary button-small" disabled={pending}
      onClick={() => startTransition(() => router.refresh())}>
      <RefreshCw size={16} className={pending ? "motion-safe:animate-spin" : undefined} aria-hidden="true" />
      {pending ? "Refreshing…" : "Refresh"}
    </button>
  );
}
