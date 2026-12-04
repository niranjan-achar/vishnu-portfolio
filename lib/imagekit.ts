import { randomUUID } from "node:crypto";
import type { Photo } from "./photo";

export const galleryFolder = "/vishnu-portfolio/series";
export function imageKitConfigured() {
  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT;
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!endpoint && !key) return false;
  if (!endpoint || !key) throw new Error("ImageKit configuration is incomplete.");
  return true;
}
export function imageKitEnabled() {
  if (process.env.PORTFOLIO_GALLERY_SOURCE !== "imagekit") return false;
  if (!imageKitConfigured()) throw new Error("Set ImageKit credentials before selecting the ImageKit gallery.");
  return true;
}

type Asset = {
  fileId: string; name: string; filePath: string; type: string;
  width: number; height: number; updatedAt: string; tags?: string[];
};
export class ImageKitError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status=status; }
}
async function api(url: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init, cache:"no-store", redirect:"error", signal:AbortSignal.timeout(init.body instanceof FormData ? 240000 : 60000),
    headers:{...init.headers, Authorization:"Basic "+Buffer.from(process.env.IMAGEKIT_PRIVATE_KEY+":").toString("base64")}
  });
  if (!response.ok) {
    const detail = await response.json().catch(()=>({}));
    if (response.status === 409 || /already exists/i.test(detail.message ?? "")) {
      throw Object.assign(new Error("Filename already exists."),{code:"EEXIST"});
    }
    throw new ImageKitError(response.status,"ImageKit returned HTTP "+response.status);
  }
  return response;
}
export async function listAssets(): Promise<Asset[]> {
  const result:Asset[] = [];
  for (let skip=0;;skip+=100) {
    const query = new URLSearchParams({path:galleryFolder+"/",type:"file",limit:"100",skip:String(skip)});
    const response = await api("https://api.imagekit.io/v1/files?"+query);
    const batch:Asset[] = await response.json();
    result.push(...batch.filter(a=>a.type==="file" && a.filePath===galleryFolder+"/"+a.name && a.width>0 && a.height>0 && /\.(jpe?g|png|webp)$/i.test(a.name) && a.name.toLowerCase()!=="logo.jpeg"));
    if(batch.length<100)break;
  }
  return result.sort((a,b)=>a.name.localeCompare(b.name,"en",{numeric:true,sensitivity:"base"}));
}
function assetVersion(a:Asset) { return a.fileId+"-"+Date.parse(a.updatedAt); }
export async function cloudGallery(titles:readonly string[]):Promise<Photo[]> {
  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT!.replace(/\/+$/,"");
  return (await listAssets()).map(a=>{
    const stem = a.name.replace(/\.[^.]+$/,"").replace(/[-_]+/g," ");
    const original = a.tags?.includes("vishnu-original") && /^\d+$/.test(stem);
    return {name:a.name,width:a.width,height:a.height,version:assetVersion(a),
      title:(original && titles[Number(stem)-1]) || (/^\d+$/.test(stem)?"Photograph "+stem:stem),
      imageUrl:endpoint+a.filePath.split("/").map(encodeURIComponent).join("/")};
  });
}
export async function uploadAsset(name:string, bytes:Buffer, tags:string[] = []) {
  const body = new FormData();
  body.set("file",new Blob([new Uint8Array(bytes)]),name);
  body.set("fileName",name);
  body.set("folder",galleryFolder);
  body.set("useUniqueFileName","false");
  body.set("overwriteFile","false");
  if(tags.length)body.set("tags",tags.join(","));
  await api("https://upload.imagekit.io/api/v1/files/upload",{method:"POST",body});
}
export async function archiveAsset(name:string, expected:string) {
  const asset=(await listAssets()).find(a=>a.name===name && assetVersion(a)===expected);
  if(!asset)return false;
  await api("https://api.imagekit.io/v1/files/move",{method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({sourceFilePath:asset.filePath,destinationPath:"/vishnu-portfolio/removed/"+randomUUID()})});
  return true;
}
