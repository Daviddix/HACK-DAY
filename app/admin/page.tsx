import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, ChevronRight, LogOut, Nfc, QrCode, Users } from "lucide-react";
import QRCode from "qrcode";
import { attendancePageSize, getAttendance } from "@/lib/attendance";
import { getCheckInUrl } from "@/lib/check-in-url";
import { logout } from "./actions";
import { CopyCheckInLink, RefreshAttendance } from "./dashboard-controls";

export const metadata: Metadata = { title: "Organiser dashboard", robots: { index: false, follow: false } };

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
});

function dashboardUrl(page: number) {
  return page === 1 ? "/admin" : `/admin?page=${page}`;
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const { page: query } = await searchParams;
  const requestedPage = typeof query === "string" ? Number(query) : 1;
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 1_000_000 ? requestedPage : 1;
  const attendance = await getAttendance(page);
  const count = attendance?.count ?? null;
  const pageCount = count === null ? 1 : Math.max(1, Math.ceil(count / attendancePageSize));
  if (attendance && page > pageCount) redirect(dashboardUrl(pageCount));

  const url = getCheckInUrl();
  const qr = url ? await QRCode.toDataURL(url, { width: 480, margin: 4, errorCorrectionLevel: "M" }) : null;

  return (
    <div className="shell dashboard">
      <div className="dashboard-heading">
        <div>
          <span className="event-badge"><span aria-hidden="true" /> MLH Hack Day</span>
          <h1>Organiser dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2">
        <Link href="/admin/cards" className="button button-primary button-small"><Nfc size={17} aria-hidden="true" /> Student NFC cards</Link>
        <form action={logout}>
          <button type="submit" className="button button-secondary button-small"><LogOut size={17} aria-hidden="true" /> Sign out</button>
        </form>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel attendance-panel" aria-labelledby="attendance-heading">
          <div className="attendance-heading">
            <div className="flex items-center gap-3">
              <span className="feature-icon"><Users size={22} aria-hidden="true" /></span>
              <div><h2 id="attendance-heading">Attendance</h2><p>{count === null ? "Total unavailable" : `${count} checked in`}</p></div>
            </div>
            <RefreshAttendance />
          </div>
          {!attendance ? <p className="attendance-message text-danger" role="alert">Couldn’t load attendance. Try refreshing.</p>
            : attendance.rows.length === 0 ? <p className="attendance-message">No check-ins yet. Create a student NFC credential or share the check-in link to get started.</p>
            : (
              <>
                <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Student attendance table">
                  <table className="attendance-table">
                    <thead><tr><th scope="col">Full name</th><th scope="col">Matriculation number</th><th scope="col">Checked in (WAT)</th></tr></thead>
                    <tbody>
                      {attendance.rows.map((row) => (
                        <tr key={row.id}>
                          <td>{row.full_name}</td><td className="matric-cell">{row.matric_number}</td>
                          <td><time dateTime={row.checked_in_at}>{dateFormat.format(new Date(row.checked_in_at))}</time></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {pageCount > 1 && (
                  <nav className="pagination" aria-label="Attendance pages">
                    {page > 1 && <Link className="back-link" href={dashboardUrl(page - 1)} prefetch={false}><ChevronLeft size={17} aria-hidden="true" /> Previous</Link>}
                    <span>Page {page} of {pageCount}</span>
                    {page < pageCount && <Link className="back-link" href={dashboardUrl(page + 1)} prefetch={false}>Next <ChevronRight size={17} aria-hidden="true" /></Link>}
                  </nav>
                )}
              </>
            )}
        </section>

        <section className="panel share-panel" aria-labelledby="share-heading">
          <div className="flex items-center gap-3">
            <span className="feature-icon"><QrCode size={22} aria-hidden="true" /></span>
            <h2 id="share-heading">Share check-in</h2>
          </div>
          {qr && url ? (
            <>
              <p className="text-sm leading-relaxed text-muted">Students can scan this QR code and enter their details as a fallback. For phone-as-card attendance, use Student NFC cards above.</p>
              <Image className="share-qr" src={qr} width={240} height={240} alt="QR code for student check-in" unoptimized />
              <a href={url} className="share-url">{url}</a>
              <CopyCheckInLink url={url} />
            </>
          ) : <p className="error-box" role="alert">The check-in URL is invalid. Set APP_URL to a valid website address.</p>}
        </section>
      </div>
    </div>
  );
}
