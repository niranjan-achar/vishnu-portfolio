import { rendition } from "../../../lib/gallery";
export async function GET(request:Request, context:{params:Promise<{name:string}>}) {
  const {name} = await context.params;
  const w = Number(new URL(request.url).searchParams.get("w"));
  try {
    const bytes = await rendition(name, [480,800,1200,1800].includes(w) ? w : 800);
    if (bytes) return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=0, must-revalidate","X-Content-Type-Options":"nosniff"}});
  } catch {}
  return new Response(null,{status:404});
}
