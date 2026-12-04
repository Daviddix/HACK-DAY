import type { Metadata } from "next";
import Link from "next/link";
import { requireOrganiser } from "@/lib/session";
import { CardForm } from "./card-form";

export const metadata: Metadata = { title: "Student NFC cards", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function Cards() {
  await requireOrganiser();
  return <div className="form-shell">
    <Link href="/admin" className="back-link">← Organiser dashboard</Link>
    <section className="panel form-panel">
      <h1>Student NFC cards</h1>
      <p className="form-intro">Prepare each student once. Their Android phone becomes their attendance card.</p>
      <CardForm />
      <div className="mt-6 border-t border-[#32332d] pt-5 text-sm leading-relaxed text-muted">
        <p className="font-bold text-white">Reader setup</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>On a second NFC-enabled Android phone, open this website in Chrome and sign in as organiser.</li>
          <li>Enable NFC on both phones. Keep both unlocked and the emulator open on the student’s phone.</li>
          <li>Hold the backs together. Open the link prompt in the same Chrome browser if Android asks.</li>
          <li>The page records attendance automatically. Repeated taps show “Already checked in”. Pull the phones apart between taps.</li>
        </ol>
        <p className="mt-3">Use a website address reachable from the reader phone. A laptop can display the live dashboard; it needs a separate NFC reader to receive taps itself.</p>
      </div>
    </section>
  </div>;
}
