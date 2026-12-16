import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { issueSession, lifetime, sessionName, validSession } from "@/lib/server/admin-session";

const derive = promisify(scrypt);
// A single-admin portal has one shared sign-in budget. Do not trust forwarded IPs.
let attempts = 0;
let resetAt = 0;
function reply(status: number) {
  return new NextResponse(null, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(req: NextRequest) {
  const session = req.cookies.get(sessionName)?.value;
  if (validSession(session)) {
    return reply(200);
  }
  return reply(401);
}

export async function POST(req: NextRequest) {
  // Next normalizes loopback IPs to localhost; compare the original Host too.
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  const loopback = host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  if (!host || (origin !== "https://" + host && !(loopback && origin === "http://" + host)) ||
      req.headers.get("content-type")?.split(";")[0] !== "application/json") return reply(403);
  if (Number(req.headers.get("content-length")) > 4096) return reply(413);
  const reader = req.body?.getReader();
  if (!reader) return reply(400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 4096) { await reader.cancel(); return reply(413); }
    chunks.push(value);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { return reply(400); }
  const flags = { path: "/", httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production" };
  const response = reply(204);
  if (body?.action === "logout") {
    response.cookies.set(sessionName, "", { ...flags, maxAge: 0 });
    return response;
  }
  const { ADMIN_EMAIL, ADMIN_HASH, ADMIN_SALT, ADMIN_SESSION_KEY } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_HASH || !/^[a-f0-9]{128}$/i.test(ADMIN_HASH) || !ADMIN_SALT || !ADMIN_SESSION_KEY || ADMIN_SESSION_KEY.length < 32) return reply(503);
  const { email, password } = body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || email.length > 254 || password.length > 256) return reply(400);
  if (Date.now() >= resetAt) { attempts = 0; resetAt = Date.now() + 900000; }
  if (attempts >= 8) {
    const limited = reply(429);
    limited.headers.set("Retry-After", String(Math.ceil((resetAt - Date.now()) / 1000)));
    return limited;
  }
  attempts++;
  const derived = await derive(password, ADMIN_SALT, 64) as Buffer;
  if (!timingSafeEqual(derived, Buffer.from(ADMIN_HASH, "hex")) || email.trim().toLowerCase() !== ADMIN_EMAIL.trim().toLowerCase()) return reply(401);
  attempts = 0;
  response.cookies.set(sessionName, issueSession(), { ...flags, maxAge: lifetime });
  return response;
}


