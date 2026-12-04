import { addPhoto, removePhoto, uploadLimit } from "../../../../lib/gallery";
import { readLimited, sameSite, signedIn } from "../../../../lib/admin";
import { ImageKitError } from "../../../../lib/imagekit";
async function allowed(request:Request) { return sameSite(request) && await signedIn(); }
export async function POST(request:Request) {
  if (!await allowed(request)) return new Response("Sign in to manage photographs.",{status:401});
  const name = new URL(request.url).searchParams.get("name") ?? "";
  const bytes = await readLimited(request,uploadLimit);
  if (!bytes?.length) return new Response("Choose a photograph up to 32 MB.",{status:413});
  try { await addPhoto(name,bytes); return new Response(null,{status:201}); }
  catch(error) {
    if (error instanceof ImageKitError) return new Response("ImageKit could not save the photograph. Check the media permissions and try again.",{status:502});
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return new Response("A photo with that name exists. Rename the file and try again.",{status:409});
    return new Response("Could not add this file. Use a valid JPG, PNG or WebP photo under 80 megapixels.",{status:422});
  }
}
export async function DELETE(request:Request) {
  if (!await allowed(request)) return new Response("Sign in to manage photographs.",{status:401});
  const query = new URL(request.url).searchParams;
  try {
    if (await removePhoto(query.get("name") ?? "",query.get("v") ?? "")) return new Response(null,{status:204});
    return new Response("The photograph has changed. Refresh before removing it.",{status:409});
  } catch { return new Response("This photograph could not be removed. Refresh and try again.",{status:404}); }
}
