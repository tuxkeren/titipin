import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "titipin_admin";
const SESSION_SECONDS = 60 * 60 * 8;

type AdminSession = { email: string; exp: number };

function sessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "titipin-dev-session-secret"
  );
}

function safeEqual(a: string, b: string) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

function adminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@titipin.id").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "TitipinDemo2026!",
  };
}

export function verifyAdminCredentials(email: string, password: string) {
  const expected = adminCredentials();
  return (
    safeEqual(email.trim().toLowerCase(), expected.email) &&
    safeEqual(password, expected.password)
  );
}

export async function loginAdmin(email: string, password: string): Promise<boolean> {
  if (!verifyAdminCredentials(email, password)) return false;

  const payload: AdminSession = {
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const token = `${encoded}.${sign(encoded)}`;

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return true;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = sign(encoded);
  if (!safeEqual(signature, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString()) as AdminSession;
    if (!payload?.email || !payload?.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function isAdmin(): Promise<boolean> {
  return Boolean(await getAdminSession());
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function clearAdminCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
