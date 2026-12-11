import { rendition, validName } from "../../../lib/gallery";
export async function GET(request:Request, context:{params:Promise<{name:string}>}) {
  const {name} = await context.params;
  const w = Number(new URL(request.url).searchParams.get("w"));
  try {
    const bytes = await rendition(name, [480,800,1200,1800,3000].includes(w) ? w : 800);
    if (bytes) return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=0, must-revalidate","X-Content-Type-Options":"nosniff"}});
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error("Could not render gallery photo", name, error);
      return new Response(null,{status:500});
    }
    // Public assets can be served by Vercel's CDN separately from the function bundle.
    if (process.env.VERCEL === "1" && validName(name)) {
      return new Response(null,{status:307,headers:{Location:"/portfolio/series/" + encodeURIComponent(name)}});
    }
  }
  return new Response(null,{status:404});
}

