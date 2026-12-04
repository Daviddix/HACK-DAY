import Link from "next/link";
import { ArrowRight, Nfc, QrCode } from "lucide-react";

export default function Home() {
  return (
    <div className="shell home">
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <span className="event-badge"><span aria-hidden="true" /> MLH Hack Day</span>
          <h1 id="hero-heading">Attendance.<br /><span>One tap.</span></h1>
          <p className="hero-description">Your phone is your student card. Tap the organiser’s NFC reader phone to record attendance, or scan the event QR code.</p>
          <Link href="/check-in" className="button button-primary">
            Check in now <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-corner art-top-left" />
          <div className="art-corner art-bottom-right" />
          <div className="signal-rings"><i /><i /><i /></div>
          <div className="illustration-phone">
            <div className="phone-camera" />
            <div className="phone-tile"><Nfc size={50} strokeWidth={1.45} /></div>
            <span className="phone-wordmark">TapIn<span>.</span></span>
            <div className="phone-home" />
          </div>
        </div>
      </section>

      <section className="methods" aria-labelledby="methods-heading">
        <h2 id="methods-heading">Two ways to check in</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <article className="method-card">
            <span className="feature-icon"><Nfc size={23} aria-hidden="true" /></span>
            <div><h3>Tap with NFC</h3><p>Load your student credential into NdefTagEmulator, then tap the organiser’s Android reader phone. Attendance is recorded when the reader opens your link.</p></div>
          </article>
          <article className="method-card">
            <span className="feature-icon"><QrCode size={22} aria-hidden="true" /></span>
            <div><h3>Scan a QR code</h3><p>Point your phone’s camera at the organiser’s QR code and open the link to check in.</p></div>
          </article>
        </div>
      </section>
    </div>
  );
}
