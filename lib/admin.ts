import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const cookieName = "photobook_admin";
export const lifetime = 8 * 3600;
export const ready = () => Boolean(process.env.PORTFOLIO_ADMIN_PASSWORD && process.env.PORTFOLIO_SESSION_KEY);
function sign(value: string) {
  return createHmac("sha256",process.env.PORTFOLIO_SESSION_KEY!).update(process.env.PORTFOLIO_ADMIN_PASSWORD!).update("|").update(value).digest("hex");
}
function equal(a: string,b: string) {
  const hash = (v:string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(hash(a),hash(b));
}
export const passwordMatches = (password:string) => ready() && equal(password,process.env.PORTFOLIO_ADMIN_PASSWORD!);
export function issueSession() {
  const value = (Date.now() + lifetime*1000) + "." + randomBytes(18).toString("hex");
  return value + "." + sign(value);
}
export async function signedIn() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!ready() || !token) return false;
  const [expires,nonce,signature,...extra] = token.split(".");
  return !extra.length && Number(expires) > Date.now() && !!nonce && !!signature && equal(sign(expires+"."+nonce),signature);
}
export function sameSite(request:Request) {
  const origin = request.headers.get("origin");
  if (request.headers.get("x-photobook") !== "admin") return false;
  if (!origin) return true;
  try { return new URL(origin).host === request.headers.get("host"); } catch { return false; }
}
export async function readLimited(request:Request, limit:number) {
  if (Number(request.headers.get("content-length")) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  let size = 0;
  const chunks:Buffer[] = [];
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); return null; }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks);
}
