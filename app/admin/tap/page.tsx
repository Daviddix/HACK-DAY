import type { Metadata } from "next";
import Link from "next/link";
import { hasOrganiserSession } from "@/lib/session";
import { readStudentCard } from "@/lib/student-card";
import { TapReceipt } from "./tap-receipt";

export const metadata: Metadata = { title: "NFC attendance", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function Tap({ searchParams }: { searchParams: Promise<{ card?: string | string[] }> }) {
  if (!(await hasOrganiserSession())) return <div className="form-shell"><section className="panel form-panel">
    <h1>Reader sign-in required</h1><p className="form-intro">On the organiser’s reader phone, sign in using the same browser, then tap the student’s phone again.</p>
    <Link href="/admin/login" className="button button-primary mt-5">Sign in as organiser</Link>
  </section></div>;
  const { card } = await searchParams;
  const student = typeof card === "string" ? readStudentCard(card) : null;
  return <div className="form-shell"><section className="panel form-panel">
    {student && typeof card === "string" ? <TapReceipt key={card} token={card} {...student} /> : <>
      <h1>Invalid student credential</h1><p className="form-intro">No attendance was recorded. Create a credential for this event and copy the complete URL into NdefTagEmulator.</p>
      <Link href="/admin/cards" className="button button-primary mt-5">Create student credential</Link>
    </>}
  </section></div>;
}
