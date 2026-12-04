# TapIn

TapIn records student attendance for MLH Hack Day. Students tap the organiser’s NFC-enabled Android phone or scan a QR code, then enter their name and matriculation number. Both methods open `/check-in`.

## Run TapIn locally

You need Node.js 24, pnpm, and a Supabase project.

1. In the [Supabase SQL Editor](https://supabase.com/dashboard), run [the attendance migration](supabase/migrations/001_attendance.sql).
2. In your project’s API settings, copy the project URL and create a secret API key. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
3. Install dependencies and copy the environment template.

   ```powershell
   pnpm install --frozen-lockfile
   Copy-Item .env.example .env.local
   ```

4. In `.env.local`, set `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Generate two different values using the command below. Use one for `ORGANISER_PASSWORD` and the other for `SESSION_SECRET`.

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

5. Run `pnpm dev` and open [TapIn](http://localhost:3000). Open [Organiser dashboard](http://localhost:3000/admin) to sign in. Sign-in lasts eight hours.

Keep `.env.local` private. Both the Supabase secret key and organiser credentials belong in server environment variables. Keep the same `EVENT_ID` across deployments for the same event. Set a different value to begin a separate attendance list.

## Deploy to Vercel

Import the repository as a Next.js project and add `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ORGANISER_PASSWORD`, `SESSION_SECRET` and `EVENT_ID` to the production environment. Run the attendance migration on the Supabase project you connect to Vercel. Deploy to a URL students can open without signing in to Vercel. [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)

Set `ENABLE_EXPERIMENTAL_COREPACK=1` in Vercel to use the pnpm version pinned in `package.json`. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build#corepack)

TapIn uses the production Vercel domain to build the check-in URL when Vercel provides it. If you use a custom domain, set `APP_URL` to its HTTPS origin, then redeploy. Open the dashboard and confirm the link opens on a student’s phone before the event.

## Demo attendance

1. Open **Organiser dashboard**, sign in, and select **Copy check-in link** under **Share check-in**.
2. In an external Android HCE app that supports NDEF URL emulation, load the copied URL as an NDEF URI record and start emulation. Keep the dashboard QR code visible on another screen. [Android NFC card emulation](https://developer.android.com/develop/connectivity/nfc/hce)
3. On a compatible student phone, turn on NFC, unlock the phone, tap it against the organiser’s phone, and open the link. If a tap gives no prompt, scan the dashboard QR code with the student’s camera. Test the two phones and emulator together before the demo.
4. Check in as `Ada Okafor` with `CSC/2024/017`. Submit `csc/2024/017` again to show **Already checked in**. In the dashboard, select **Refresh** and confirm that only one row appears.

Use the deployed site for a phone demo. For a local demo on the same Wi-Fi, run `pnpm dev --hostname 0.0.0.0` and set `APP_URL` to the computer’s reachable LAN address, including port `3000`. On a phone, `localhost` points to the phone itself.

If you see **We couldn’t record your attendance**, confirm the Supabase project is reachable, the secret key is correct, and you ran the migration. If organiser sign-in is unavailable, check that both organiser credentials are set and `SESSION_SECRET` contains at least 32 characters.
