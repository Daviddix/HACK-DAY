"use client";

import Link from "next/link";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { recordCard } from "./actions";

type Status = "recording" | Awaited<ReturnType<typeof recordCard>>;
const headings: Record<Status, string> = {
  recording: "Recording attendance…", recorded: "Attendance recorded", duplicate: "Already checked in",
  unavailable: "Couldn’t record attendance", unauthorised: "Reader sign-in required", invalid: "Invalid student credential",
};

export function TapReceipt({ token, fullName, matricNumber }: { token: string; fullName: string; matricNumber: string }) {
  const [status, setStatus] = useState<Status>("recording");
  const inFlight = useRef(false);
  const submit = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus("recording");
    try { setStatus(await recordCard(token)); }
    catch { setStatus("unavailable"); }
    finally { inFlight.current = false; }
  }, [token]);

  useEffect(() => { startTransition(() => submit()); }, [submit]);

  return <div aria-live="polite">
    <h1>{headings[status]}</h1>
    <p className="mt-5 text-xl font-bold">{fullName}</p>
    <p className="mt-2 font-mono text-muted">{matricNumber}</p>
    {(status === "recorded" || status === "duplicate") && <p className="form-intro">Ready for the next student. Separate the phones, then tap the next student’s phone.</p>}
    {status === "unavailable" && <><p className="form-intro">Check the internet and database connection, then try again.</p><button className="button button-primary mt-5" onClick={() => startTransition(() => submit())}>Retry recording</button></>}
    {status === "unauthorised" && <p className="form-intro">Sign in as organiser in this browser, then tap the student’s phone again.</p>}
    {status === "unauthorised" && <Link href="/admin/login" className="button button-primary mt-5">Sign in as organiser</Link>}
    <Link href="/admin" className="button button-secondary mt-5 w-full">View attendance dashboard</Link>
  </div>;
}
