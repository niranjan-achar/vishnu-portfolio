# Vishnu Shetty Photography

## Run locally

Use Node.js 24. From the project directory, run `npm ci`, `npm run admin:setup` and `npm run dev`. Open the local URL printed by Next.js. To run a production build, use `npm run build` and `npm start`.

## Studio access

Double-click the round logo in the header, double-tap it on a phone, or focus it with the keyboard and press Enter. The studio is also available at `/admin`. Sign in with the value of `PORTFOLIO_ADMIN_PASSWORD` in the private project-root file `.env.local`. Setup generates a random password and session key. To change the password, edit that value and restart the server. This also invalidates existing sessions.

Upload one or more JPG, JPEG, PNG or WebP photographs. The limit is 32 MB and 80 megapixels per file. A duplicate filename will prompt you to rename your upload. Select **Remove** and **Confirm removal** to take a photograph out of the gallery. Removed admin files are recoverable in `.photobook/removed`.

## Portfolio files

The public gallery reads `public/portfolio/series` on each page request and sorts filenames numerically. Adding or removing files there also updates the gallery after a refresh. Optimized WebP renditions are generated in `.photobook/cache`. The studio logo filename `logo.jpeg` is reserved. The cover uses `hero/hero-1.jpeg`, and the About section uses `hero-2.jpeg` in the About or hero folder.

The résumé button opens `vishnu-shetty-resume.pdf`. The portfolio root and the existing series folder are both supported.

## Hosting

Run one Node.js server with a persistent writable filesystem. Keep the series directory, private gallery data and server credentials across restarts and deployments. Use HTTPS in production. If a reverse proxy terminates TLS, set `PORTFOLIO_HTTPS=1` and preserve the public host. Static export and ephemeral serverless storage cannot persist these gallery edits.
