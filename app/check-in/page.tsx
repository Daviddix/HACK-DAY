import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CheckInForm } from "./check-in-form";

export const metadata: Metadata = { title: "Student check-in" };

export default function CheckInPage() {
  return (
    <div className="form-shell">
      <Link className="back-link" href="/"><ArrowLeft size={16} aria-hidden="true" /> Back to home</Link>
      <CheckInForm />
    </div>
  );
}
