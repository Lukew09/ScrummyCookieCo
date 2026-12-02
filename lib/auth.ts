import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
const COOKIE = "scrummy-admin-session";
const lifetime = 60 * 60 * 8;
function key() {
 const secret = process.env.AUTH_SECRET;
 if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters.");
 return new TextEncoder().encode(secret);
}
export async function createAdminSession(id: string, email: string, role: string) {
 const token = await new SignJWT({ email, role }).setProtectedHeader({ alg: "HS256" }).setSubject(id).setIssuedAt().setExpirationTime(`${lifetime}s`).sign(key());
 (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: lifetime });
}
export async function clearAdminSession() { (await cookies()).delete(COOKIE); }
export async function getAdmin() {
 const token = (await cookies()).get(COOKIE)?.value;
 if (!token) return null;
 try {
  const { payload } = await jwtVerify(token, key());
  if (typeof payload.sub !== "string" || typeof payload.email !== "string") return null;
  const admin = await prisma.adminUser.findUnique({ where: { id: payload.sub } });
  if (!admin || !admin.isActive || admin.email !== payload.email) return null;
  return { id: admin.id, email: admin.email, name: admin.name, role: admin.role };
 } catch { return null; }
}
export async function requireAdmin() {
 const admin = await getAdmin();
 if (!admin) throw new Error("Administrator authentication required.");
 return admin;
}