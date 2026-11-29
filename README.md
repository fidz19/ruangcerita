# Ruang Cerita

Student counseling portal and BK follow-up panel built with Next.js.

Run locally with `npm run dev`. The demo staff credentials appear only outside production.

## Production setup

Set `BK_BU_SARI_PIN`, `BK_PAK_BUDI_PIN`, `BK_BU_RINA_PIN`, and
`BK_ADMIN_PIN` to distinct random values at least 12 characters long. Set
`BK_SESSION_SECRET` to a random value at least 32 characters long. Production
login is disabled when a required value is missing, too short, or shared.

Run one server with persistent disk mounted at the project working directory. Tickets and articles live in `.data/ruangcerita.json`; back up this file. The in-process submission limit trusts `X-Real-IP` or `X-Forwarded-For` from the server's reverse proxy.
