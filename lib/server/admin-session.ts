import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const sessionName = process.env.NODE_ENV === "production" ? "__Host-bhakti-admin" : "bhakti-admin";
export const lifetime = 1800;

function signature(value: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_KEY!).update(value).digest("hex");
}

export function issueSession() {
  const value = Date.now() + lifetime * 1000 + "." + randomBytes(24).toString("hex");
  return value + "." + signature(value);
}

export function validSession(token?: string) {
  if (!process.env.ADMIN_SESSION_KEY || process.env.ADMIN_SESSION_KEY.length < 32 || !token || !/^\d{13}\.[a-f0-9]{48}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expires, nonce, mac] = token.split(".");
  return Number(expires) > Date.now() && timingSafeEqual(Buffer.from(mac), Buffer.from(signature(expires + "." + nonce)));
}
