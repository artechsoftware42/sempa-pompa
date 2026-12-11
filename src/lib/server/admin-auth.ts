import "server-only";
import { createHmac, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "sempa_admin";
const MAX_AGE = 8 * 60 * 60;
function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("Admin oturum ayarı eksik.");
  return value;
}
function equal(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}
export function credentialsMatch(username: string, password: string) {
  return !!process.env.ADMIN_USERNAME && !!process.env.ADMIN_PASSWORD &&
    equal(username, process.env.ADMIN_USERNAME) && equal(password, process.env.ADMIN_PASSWORD);
}
function signature(value: string) { return createHmac("sha256", secret()).update(value).digest("base64url"); }
export function createSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000, nonce: randomBytes(16).toString("hex"), credential: createHash("sha256").update(process.env.ADMIN_USERNAME + ":" + process.env.ADMIN_PASSWORD).digest("hex") })).toString("base64url");
  return payload + "." + signature(payload);
}
export async function isAdmin() {
  try {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return false;
    const [payload, signed, extra] = token.split(".");
    if (!payload || !signed || extra || !equal(signed, signature(payload))) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof data.exp === "number" && data.exp > Date.now() && equal(data.credential ?? "", createHash("sha256").update(process.env.ADMIN_USERNAME + ":" + process.env.ADMIN_PASSWORD).digest("hex"));
  } catch { return false; }
}
export async function requireAdmin() { if (!await isAdmin()) redirect("/admin/login"); }
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === request.headers.get("host") && ["http:","https:"].includes(new URL(origin).protocol); } catch { return false; }
}
export const cookieOptions = { httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE };
const attempts = new Map<string, { count:number; expires:number }>();
export function loginAllowed() {
  const entry = attempts.get("admin");
  if (!entry || entry.expires < Date.now()) { attempts.delete("admin"); return true; }
  return entry.count < 8;
}
export function recordAttempt(success: boolean) {
  if (success) { attempts.delete("admin"); return; }
  const previous = attempts.get("admin");
  attempts.set("admin", { count: (previous?.expires && previous.expires > Date.now() ? previous.count : 0) + 1, expires: Date.now() + 5 * 60 * 1000 });
}
