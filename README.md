# Ruang Cerita

Student counseling portal and BK follow-up panel built with Next.js.

Run locally with `npm run dev`. Configure `BK_ADMIN_PIN` and `BK_SESSION_SECRET` to enable staff login.

## Production setup

Set `BK_ADMIN_PIN` to a random value at least 12 characters long and
`BK_SESSION_SECRET` to a random value at least 32 characters long. Production
admin login is disabled when either value is missing or too short. Add counselor
accounts from the admin panel after deployment.

Run one server with persistent disk mounted at the project working directory. Tickets, articles, counselor accounts, and offline service information live in `.data/ruangcerita.json`; back up this file. The repository starts with no tickets or articles and only the admin account. The in-process submission limit trusts `X-Real-IP` or `X-Forwarded-For` from the server's reverse proxy.
