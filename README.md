# Weekend PM + BA Track

A weekend learning roadmap for project management and business analysis: 96 tasks in 3 phases, 19 free or low-cost certifications, on-the-job habits, notes, sub-tasks and a study log. Progress is saved on a server, so every device you sign in on shows the same data.

No build step and no dependencies. It needs Node 18 or newer.

## Run it on your computer

```bash
APP_PASSWORD="a long passphrase" npm start
```

Open http://localhost:3000 and sign in. Progress is stored in `./data/progress.json`. Run the tests with `npm test`.

## Put it on GitHub

**Web:** create a new empty repository on github.com, choose "uploading an existing file", and drag in everything in this folder (keep the `public` and `test` folders as they are).

**Command line:**

```bash
git init && git add . && git commit -m "Weekend PM + BA Track"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

Never commit a `.env` file. `.gitignore` already excludes it, and `data/` too.

## Deploy on Railway

1. In Railway choose **New Project**, then **Deploy from GitHub repo**, and pick your repository. Railway detects Node and runs `npm start`.
2. Open the service's **Variables** tab and add `APP_PASSWORD` (8+ characters). Optional: `DATA_DIR=/data`.
3. **Add a Volume** to the service and mount it at `/data`. Without a volume, progress is erased on every deploy. The dashboard shows a warning if the server has no persistent storage.
4. Open **Settings, Networking, Generate Domain**. Visit the URL and sign in.
5. Check `https://YOUR-URL/api/health`. It should answer `{"ok":true}`.

Railway's pricing and free-trial terms change, so check railway.com/pricing before relying on it.

### Troubleshooting

- **Volume permission errors in the logs:** add the variable `RAILWAY_RUN_UID=0`.
- **502 or "application failed to respond":** the server must listen on Railway's `PORT`. This app does that by default; make sure you did not set `PORT` yourself.
- **Brief downtime on redeploy:** normal for a service with a volume.
- **Signed out everywhere:** changing `APP_PASSWORD` (or `SESSION_SECRET`) invalidates every session. Sign in again.
- **Wrong order of edits:** when two devices change the same item, the later edit wins. Keep device clocks roughly correct (automatic time is fine).

## How syncing works

Every edit is saved on the device first, then sent to the server within a second. Offline edits are kept and merged when the connection returns; the newest edit per item wins, so work done on two devices is combined rather than overwritten. **Import** and **Reset** replace the data on every device. Filters and open sections stay on each device.

## Moving over from the single-file version

In the old file click **Export progress**, then sign in to the hosted app and click **Import progress**. Exports from the old file are accepted.

## Security notes

Sign-in uses one shared password, a signed HttpOnly cookie, rate limiting and a strict Content-Security-Policy. Use a long, unique passphrase and keep the site on HTTPS (Railway domains are). This is a personal tool, not a multi-user system.

## Certifications

Each card says what was confirmed on the provider's page and what could not be. Offers change, so confirm the price before you enrol.
