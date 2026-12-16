import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "nb_admin_session";

function getSecret() {
  return process.env.ADMIN_PASSWORD || "NightBoostFallbackSecret";
}

export function createSessionToken() {
  const secret = getSecret();
  const payload = `admin:${Date.now()}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64")}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes(".")) return false;
  const [encoded, sig] = token.split(".");
  try {
    const payload = Buffer.from(encoded, "base64").toString("utf8");
    if (!payload.startsWith("admin:")) return false;
    const expected = crypto
      .createHmac("sha256", getSecret())
      .update(payload)
      .digest("hex");
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function isAdminAuthenticated() {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export { COOKIE_NAME };
