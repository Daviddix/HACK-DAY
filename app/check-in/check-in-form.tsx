"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck, ClipboardCheck, LoaderCircle } from "lucide-react";
import { checkIn } from "./actions";

export function CheckInForm() {
  const [state, action, pending] = useActionState(checkIn, { status: "idle" });
  const [fullName, setFullName] = useState("");
  const [matricNumber, setMatricNumber] = useState("");
  const receiptHeading = useRef<HTMLHeadingElement>(null);
  const finished = state.status === "recorded" || state.status === "duplicate";

  useEffect(() => {
    if (finished) receiptHeading.current?.focus();
  }, [finished]);

  if (finished) {
    const duplicate = state.status === "duplicate";
    return (
      <section className="panel form-panel text-center" aria-labelledby="receipt-title">
        <span className="feature-icon receipt-icon"><CircleCheck size={27} aria-hidden="true" /></span>
        <h1 id="receipt-title" tabIndex={-1} ref={receiptHeading}>{duplicate ? "Already checked in" : "You’re checked in!"}</h1>
        <p className="form-intro">{duplicate ? "This matriculation number is already on the attendance list for MLH Hack Day." : "Your attendance for MLH Hack Day is recorded."}</p>
        <Link href="/" className="button button-primary mt-7">Back to TapIn <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    );
  }

  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <section className="panel form-panel" aria-labelledby="check-in-title">
      <span className="feature-icon form-icon"><ClipboardCheck size={23} aria-hidden="true" /></span>
      <h1 id="check-in-title">Student check-in</h1>
      <p className="form-intro">Enter your details to record your attendance at MLH Hack Day.</p>
      <form action={action} noValidate className="mt-7 grid gap-5" aria-busy={pending}>
        <div className="field">
          <label htmlFor="full-name">Full name</label>
          <input id="full-name" name="fullName" autoComplete="name" placeholder="e.g. Ada Okafor" required
            value={fullName} onChange={(event) => setFullName(event.target.value)} readOnly={pending}
            aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "name-error" : undefined} />
          {errors.fullName && <p id="name-error" className="field-error" role="alert">{errors.fullName[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="matric-number">Matriculation number</label>
          <input id="matric-number" name="matricNumber" autoComplete="off" autoCapitalize="characters" spellCheck={false}
            placeholder="e.g. CSC/2024/017" required value={matricNumber} onChange={(event) => setMatricNumber(event.target.value)}
            readOnly={pending} aria-invalid={Boolean(errors.matricNumber)} aria-describedby={errors.matricNumber ? "matric-error" : undefined} />
          {errors.matricNumber && <p id="matric-error" className="field-error" role="alert">{errors.matricNumber[0]}</p>}
        </div>
        {state.status === "unavailable" && <p className="error-box" role="alert">We couldn’t record your attendance. Try again in a moment.</p>}
        <button type="submit" disabled={pending} className="button button-primary mt-1 w-full">
          {pending ? <>Checking in… <LoaderCircle className="motion-safe:animate-spin" size={18} aria-hidden="true" /></>
            : <>Check in <ArrowRight size={18} aria-hidden="true" /></>}
        </button>
      </form>
    </section>
  );
}
