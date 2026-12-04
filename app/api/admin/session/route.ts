import { NextResponse } from "next/server";
import { cookieName, issueSession, lifetime, passwordMatches, readLimited, ready, sameSite } from "../../../../lib/admin";
let attempts = 0, reset = 0;
export async function POST(request:Request) {
  if (!sameSite(request)) return new Response(null,{status:403});
  if (!ready()) return new Response("Run npm run admin:setup and restart the server.",{status:503});
  if (Date.now() > reset) { attempts=0; reset=Date.now()+60_000; }
  if (attempts >= 12) return new Response("Too many attempts. Try again in a minute.",{status:429});
  const bytes = await readLimited(request,2048);
  if (!bytes || !passwordMatches(bytes.toString())) { attempts++; return new Response("That password didn’t match. Try again.",{status:401}); }
  const response = new NextResponse(null,{status:204});
  response.cookies.set(cookieName,issueSession(),{httpOnly:true,sameSite:"strict",secure:new URL(request.url).protocol === "https:" || process.env.PORTFOLIO_HTTPS === "1",path:"/",maxAge:lifetime});
  return response;
}
export async function DELETE(request:Request) {
  if (!sameSite(request)) return new Response(null,{status:403});
  const response = new NextResponse(null,{status:204});
  response.cookies.delete(cookieName);
  return response;
}
