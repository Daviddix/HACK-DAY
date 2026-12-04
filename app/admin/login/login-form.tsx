"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { login } from "../actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");

  return (
    <form action={action} className="mt-7 grid gap-5" aria-busy={pending}>
      <div className="field">
        <label htmlFor="organiser-password">Password</label>
        <input id="organiser-password" name="password" type="password" autoComplete="current-password" required maxLength={1024}
          readOnly={pending} aria-describedby={error ? "login-error" : undefined} />
      </div>
      {error && <p id="login-error" className="error-box" role="alert">{error}</p>}
      <button type="submit" disabled={pending} className="button button-primary w-full">
        {pending ? <>Signing in… <LoaderCircle className="motion-safe:animate-spin" size={18} aria-hidden="true" /></>
          : <>Sign in <ArrowRight size={18} aria-hidden="true" /></>}
      </button>
    </form>
  );
}
