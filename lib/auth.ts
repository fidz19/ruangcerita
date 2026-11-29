import crypto from "node:crypto";
import { cookies } from "next/headers";
import { COUNSELORS } from "./seed";
import { Counselor } from "./types";

export const STAFF_COOKIE_NAME = "rc_bk_session";

const isProduction = process.env.NODE_ENV === "production";
const STAFF_CREDENTIALS: Record<string, string> = {
  "bu-sari": process.env.BK_BU_SARI_PIN || (isProduction ? "" : "bk2026"),
  "pak-budi": process.env.BK_PAK_BUDI_PIN || (isProduction ? "" : "bk2026"),
  "bu-rina": process.env.BK_BU_RINA_PIN || (isProduction ? "" : "bk2026"),
  "koordinator-bk": process.env.BK_ADMIN_PIN || (isProduction ? "" : "admin2026"),
};

function getSecret(): string | null {
  const secret = process.env.BK_SESSION_SECRET;
  if (secret && (!isProduction || secret.length >= 32)) return secret;
  return isProduction ? null : "ruang-cerita-dev-secret-2026";
}

function sign(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
}

export function verifyStaffCredentials(
  counselorId: string,
  pin: string
): Counselor | null {
  const expectedPin = STAFF_CREDENTIALS[counselorId];
  if (
    !expectedPin ||
    (isProduction && expectedPin.length < 12) ||
    (isProduction &&
      Object.entries(STAFF_CREDENTIALS).some(
        ([id, value]) => id !== counselorId && value === expectedPin
      )) ||
    !getSecret() ||
    pin.trim() !== expectedPin
  ) {
    return null;
  }
  return COUNSELORS.find((c) => c.id === counselorId) ?? null;
}

export function createStaffToken(counselorId: string): string {
  const secret = getSecret();
  if (!secret) {
    throw new Error(
      "BK_SESSION_SECRET must be at least 32 characters in production."
    );
  }
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const payload = Buffer.from(
    JSON.stringify({ id: counselorId, exp }),
    "utf8"
  ).toString("base64url");
  const sig = sign(payload, secret);
  return `${payload}.${sig}`;
}

export function parseStaffToken(token: string | undefined): Counselor | null {
  if (!token) return null;
  const secret = getSecret();
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = sign(payload, secret);
  if (sig.length !== expectedSig.length) return null;
  if (
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { id: string; exp: number };
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return COUNSELORS.find((c) => c.id === decoded.id) ?? null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedStaff(): Promise<Counselor | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(STAFF_COOKIE_NAME)?.value;
  return parseStaffToken(token);
}
