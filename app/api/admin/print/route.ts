import { readLimited,signedIn,sameSite } from "../../../../lib/admin";
import { savePrint } from "../../../../lib/prints";
export async function PUT(request:Request){
  if(!sameSite(request)||!await signedIn())return new Response("Sign in again.",{status:401});
  const q=new URL(request.url).searchParams;
  const bytes=await readLimited(request,4_000_000);
  if(!bytes)return new Response("Image exceeds the upload limit.",{status:413});
  try{
    const saved=await savePrint(q.get("slot")??"",q.get("name")??"",q.get("v")??"",bytes);
    return saved?new Response(null,{status:204}):new Response("Photo changed. Refresh before editing.",{status:409});
  }catch{return new Response("Could not save the photo. Check the image and storage connection.",{status:422});}
}
