import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Nfc } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "TapIn · MLH Hack Day", template: "%s · TapIn" },
  description: "Check in to MLH Hack Day by tapping the organiser’s phone or scanning the event QR code.",
  icons: { icon: "/tapin-icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="shell flex min-h-[72px] items-center justify-between gap-4">
            <Link href="/" className="brand" aria-label="TapIn home">
              <span className="brand-icon"><Nfc size={21} aria-hidden="true" /></span>
              <span>TapIn<span className="brand-dot">.</span></span>
            </Link>
            <Link href="/admin" className="nav-link">
              Organiser dashboard <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="site-footer">
          <div className="shell flex min-h-[66px] flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-sm">
            <span>TapIn <span aria-hidden="true">/</span> MLH Hack Day</span>
            <span>Student attendance</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
