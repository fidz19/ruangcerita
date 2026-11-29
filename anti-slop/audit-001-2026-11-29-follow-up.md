# Follow-up: Audit 001

## Resolved

- **Finding 1:** Production login now requires distinct per-account credentials and a session secret. Credentials must meet minimum lengths, and demo PINs are shown only outside production.
- **Finding 2:** New ticket codes now use 128 bits of cryptographic randomness. The student lookup flow and returned status details remain the same.
- **Finding 3:** The local JSON store now writes by temporary file and rename, and storage errors no longer fall back to memory or silently acknowledge writes. This matches the requested single-server setup when its disk persists.
- **Finding 4:** Ticket submission now limits JSON body size, field lengths, and request rate. The in-process rate limit trusts the configured reverse proxy's client IP header.
- **Finding 6:** Both overlays now use native modal dialogs, which manage keyboard focus; the article reader restores focus to its opener.
- **Finding 7:** Production staff cookies now use the Secure flag.

## Compact-code pass

- Removed two unused WhatsApp helpers and the five unreferenced starter SVGs.
- Removed duplicate `onInput` handlers and an unnecessary helper export.
- Replaced the generic starter README with project run and deployment requirements.

## Still open

- **Finding 5:** No design direction or anti-slop dials were added. This would define visual direction, which was outside the requested code and security fixes.
- **Finding 8:** The font and icon choices still have no documented product reason.

## Checks

- `npm run lint`: passed.
- `npm run build`: passed.
- Confirmed the demo PINs and development signing secret do not appear in production client chunks.
- No tests or browser walkthrough were run. The site must run behind a reverse proxy that overwrites the client IP header for the in-process submission limit to work as intended.
