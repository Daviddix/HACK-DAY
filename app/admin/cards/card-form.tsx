"use client";

import { useActionState, useState } from "react";
import { generateCard } from "./actions";

export function CardForm() {
  const [state, action, pending] = useActionState(generateCard, {});
  const [copied, setCopied] = useState<string | null>(null);

  return <>
    <form action={action} className="mt-6 grid gap-4">
      <div className="field"><label htmlFor="fullName">Student full name</label><input id="fullName" name="fullName" required maxLength={100} placeholder="Ada Okafor" /></div>
      <div className="field"><label htmlFor="matricNumber">Matriculation number</label><input id="matricNumber" name="matricNumber" required maxLength={40} placeholder="CSC/2024/017" /></div>
      {state.error && <p className="error-box" role="alert">{state.error}</p>}
      <button className="button button-primary" disabled={pending}>{pending ? "Creating…" : "Create student NFC credential"}</button>
    </form>
    {state.url && <div className="mt-6 grid gap-3" aria-live="polite">
      <h2 className="font-bold">Credential for {state.name}</h2>
      <p className="text-sm leading-relaxed text-muted">On the student’s phone, select URL in NdefTagEmulator, paste this entire link and start emulation. Creating a credential does not mark attendance.</p>
      <div className="field"><label htmlFor="cardUrl">Student card URL</label><input id="cardUrl" readOnly value={state.url} onFocus={event => event.target.select()} /></div>
      <button type="button" className="button button-secondary" onClick={async () => {
        try { await navigator.clipboard.writeText(state.url!); setCopied(state.url!); }
        catch { setCopied("failed"); }
      }}>{copied === state.url ? "Copied" : "Copy credential URL"}</button>
      {copied === "failed" && <p className="text-sm text-muted">Select the URL above and copy it manually.</p>}
      <p className="text-sm text-muted">Keep this link with the student: it contains their name and matriculation number. Only a signed-in organiser can use it to record attendance.</p>
    </div>}
  </>;
}
