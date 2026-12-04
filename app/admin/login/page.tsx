import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { hasOrganiserSession } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Organiser sign-in", robots: { index: false, follow: false } };

export default async function OrganiserLoginPage() {
  if (await hasOrganiserSession()) redirect("/admin");

  return (
    <div className="form-shell">
      <Link className="back-link" href="/"><ArrowLeft size={16} aria-hidden="true" /> Back to home</Link>
      <section className="panel form-panel" aria-labelledby="login-title">
        <span className="feature-icon form-icon"><LockKeyhole size={23} aria-hidden="true" /></span>
        <h1 id="login-title">Organiser sign-in</h1>
        <p className="form-intro">Enter your password to view attendance and share the check-in link.</p>
        <LoginForm />
      </section>
    </div>
  );
}
