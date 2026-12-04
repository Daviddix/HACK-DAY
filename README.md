# TapIn

TapIn records student attendance for MLH Hack Day. A student’s Android phone emulates their NFC credential using NdefTagEmulator. An organiser’s NFC-enabled Android phone reads the credential URL and records attendance without entering student details again. A laptop can display the dashboard, which refreshes every five seconds. QR self-check-in remains available as a fallback.

## Run TapIn locally

You need Docker with Docker Compose. For development outside Docker, also install Node.js 24 and pnpm.

1. Copy the environment template:

   ```sh
   cp .env.example .env.local
   ```

   In PowerShell, use `Copy-Item .env.example .env.local`.

2. In `.env.local`, set `ORGANISER_PASSWORD` and a `SESSION_SECRET` of at least 32 characters. Generate two different values using the command below, or a password manager:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. Start the app and PostgreSQL:

   ```sh
   docker compose --env-file .env.local up --build -d
   ```

4. Open [TapIn](http://localhost:3000) or the [Organiser dashboard](http://localhost:3000/admin). Sign-in lasts eight hours. The production container uses secure session cookies; use localhost for local testing and HTTPS when hosting it on another address.

PostgreSQL initializes [the attendance schema](db/migrations/001_attendance.sql) on its first start and stores data in the `postgres_data` Docker volume. `docker compose --env-file .env.local down` stops the services and preserves attendance. Adding `-v` deletes that data. Initialization scripts only run on an empty volume; apply future migrations explicitly to an existing database.

The database port is bound to localhost. `POSTGRES_PASSWORD` is used by both Docker services. If you change it for host development, also update the password in `DATABASE_URL` (URL-encode special characters). Changing the environment variable does not rotate the password in an existing database volume.

To run Next.js with hot reload while PostgreSQL stays in Docker:

```sh
pnpm install --frozen-lockfile
docker compose --env-file .env.local up -d db
pnpm dev
```

Stop the Docker `app` service first if it already occupies port 3000: `docker compose --env-file .env.local stop app`.

Keep `.env.local` private. Database and organiser credentials belong in server environment variables. Keep the same `EVENT_ID` across deployments for the same event. Set a different value to begin a separate attendance list.

## Deploy

On a Docker host, use the same Compose command, set a strong `POSTGRES_PASSWORD` before initializing the database, and put the app behind an HTTPS reverse proxy. Set `APP_URL` to its public HTTPS origin and recreate the app after environment changes. Back up the PostgreSQL volume before changing database versions or applying migrations.

If you deploy the app to Vercel instead, provide a PostgreSQL server reachable from Vercel; a local Docker database is only reachable on its host. Set `DATABASE_URL` (including your database provider's TLS configuration), `ORGANISER_PASSWORD`, `SESSION_SECRET` and `EVENT_ID` in the production environment and apply the attendance migration to that database. Deploy to a URL students can open without signing in to Vercel. [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)

Set `ENABLE_EXPERIMENTAL_COREPACK=1` in Vercel to use the pnpm version pinned in `package.json`. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build#corepack)

TapIn uses the production Vercel domain to build the check-in URL when Vercel provides it. If you use a custom domain, set `APP_URL` to its HTTPS origin, then redeploy. Open the dashboard and confirm the link opens on a student’s phone before the event.

Existing attendance is not copied automatically from a previous database. Export the `attendance` table as CSV, then import it into Docker PostgreSQL with the same column order (`id, event_id, full_name, matric_number, checked_in_at`). Keep the same `EVENT_ID` to display those records.

## 30-minute NFC demo (no physical cards)

You need two NFC-enabled Android phones with NFC enabled, an internet-accessible deployment and a working attendance database. The student phone must support HCE and run NdefTagEmulator. The reader phone needs Chrome signed in as organiser. A laptop is optional for displaying the dashboard; a laptop alone cannot receive NFC taps without a compatible external reader.

1. Set `APP_URL` to your deployed website’s HTTPS origin. Open that address in Chrome on the **reader phone** and sign in at `/admin`. Set Chrome as the browser used to open NFC links so it keeps the organiser session.
2. Select **Student NFC cards**. Enter `Ada Okafor` and `CSC/2024/017`, then select **Create student NFC credential**. This prepares the credential without recording attendance.
3. Copy the entire generated credential URL to the **student phone**. In **NdefTagEmulator**, select **URL** (not Text), paste the link and start emulation. Keep the emulator open and the phone unlocked.
4. Keep the reader phone unlocked and hold the backs of the phones together near their NFC antennas. Android reads the URL; if it displays a link or browser prompt, open it in the same Chrome browser where you signed in. The attendance page submits automatically and shows **Attendance recorded**, with the student’s name and matriculation number.
5. Separate the phones and tap again. The page shows **Already checked in**, and the database retains one attendance row per student per event.
6. Open `/admin` on a laptop to show attendance. Visible dashboards refresh every five seconds. To demo another student using the same emulator phone, generate a new credential and replace the emulator URL.

This flow uses Android’s built-in NDEF URL handling, not the browser’s Web NFC API. It does not require a custom native reader application. Android may require a prompt to open the URL; silent background scanning is not promised. Test the actual two phones before presenting. [Android NFC tag dispatch](https://developer.android.com/develop/connectivity/nfc/nfc)

Credential URLs contain the student’s name and matriculation number, signed by the server and tied to `EVENT_ID`. Keep them private. Changing `SESSION_SECRET` invalidates existing credentials. Only a signed-in organiser can record attendance from a credential; link previews and GET requests do not insert records. Opening a credential in the signed-in browser can record attendance without a physical tap, so this is a hackathon demonstration, not proof of physical presence.

If the phones do not detect each other, check NFC is enabled on both, the emulator says it is emulating a URL, both screens are unlocked, and move the backs slowly to align the antennas. If NFC still fails, copy the student credential URL into the signed-in reader browser to verify the attendance flow, or use the dashboard’s QR self-check-in fallback. The fallback is not an NFC scan.

Use the deployed site for a phone demo. For local testing on the same Wi-Fi, run `pnpm dev --hostname 0.0.0.0` and set `APP_URL` to the computer’s reachable LAN address including port `3000`. On a phone, `localhost` points to the phone itself. Production uses secure cookies, so use HTTPS for a deployed reader.

If you see **We couldn’t record your attendance**, check `docker compose --env-file .env.local ps` and `docker compose --env-file .env.local logs db app`. For host development, confirm `DATABASE_URL` matches the database credentials and port. If organiser sign-in is unavailable, check that both organiser credentials are set and `SESSION_SECRET` contains at least 32 characters.
