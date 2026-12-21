import { createHash, randomUUID } from "node:crypto";
import { access, link, mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import sharp from "sharp";
import type { Photo } from "./photo";
import { archiveAsset, cloudGallery, imageKitEnabled, uploadAsset, waitForGalleryIndex } from "./imagekit.ts";

export const root = path.join(process.cwd(), "public", "portfolio");
const series = path.join(root, "series");
const privateDir = path.join(process.cwd(), ".photobook");
export const uploadLimit = 32 * 1024 * 1024;
export const validName = (name: string) => !/[\\/:*?"<>|\x00-\x1f]/.test(name) && !name.startsWith(".") && /\.(jpe?g|png|webp)$/i.test(name);
const descriptions = [
  "A portrait in the garden", "An afternoon in pastels", "Gathered around",
  "In anticipation", "Behind the portrait", "Garden details", "Birthday portrait",
  "Everyone together", "Before the guests arrive", "At the birthday table",
  "A family celebration", "In the audience"
];
const originalSizes = [25888980,7057029,20689990,6248316,19328298,26432010,16121167,8941682,15962667,22279645,19214897,8128632];
const metadata = new Map<string, Photo>();
export function version(s: {size: number; mtimeMs: number}) {
  return s.size.toString(36) + "-" + Math.trunc(s.mtimeMs).toString(36);
}
export async function portfolioFile(...candidates: string[]) {
  for (const name of candidates) {
    try { await access(path.join(root, name)); return "/portfolio/" + name; } catch {}
  }
  return null;
}
export async function gallery(): Promise<Photo[]> {
  if (imageKitEnabled()) return cloudGallery(descriptions);
  if(process.env.VERCEL==="1") return JSON.parse(await readFile(path.join(privateDir,"deployed-gallery.json"),"utf8"));
  return localGallery();
}
export async function localGallery(): Promise<Photo[]> {
  const files = await readdir(series, {withFileTypes:true}).catch(error => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const entries = files.filter(e => e.isFile() && validName(e.name) && e.name.toLowerCase() !== "logo.jpeg");
  entries.sort((a,b) => a.name.localeCompare(b.name, "en", {numeric:true, sensitivity:"base"}));
  const result: Photo[] = [];
  for (const {name} of entries) {
    try {
      const file = path.join(series, name);
      const s = await stat(file);
      const key = version(s);
      let photo = metadata.get(name);
      if (photo?.version !== key) {
        const m = await sharp(file).metadata();
        const i = Number.parseInt(name, 10) - 1;
        const original = name === (i + 1) + ".JPG" && originalSizes[i] === s.size;
        const stem = path.parse(name).name.replace(/[-_]+/g, " ");
        photo = { name, version:key, width:m.autoOrient.width, height:m.autoOrient.height,
          title:original ? descriptions[i] : /^\d+$/.test(stem) ? "Photograph " + stem : stem };
        metadata.set(name, photo);
      }
      result.push(photo);
    } catch { /* Skip incomplete copies and unreadable photographs. */ }
  }
  return result;
}
export async function rendition(name: string, width: number) {
  if (!validName(name)) return null;
  const source = path.join(series, name);
  const s = await stat(source);
  const key = createHash("sha256").update([name,version(s),width].join("|")).digest("hex");
  const dir = process.env.VERCEL === "1" ? path.join(tmpdir(), "photobook-cache") : path.join(privateDir, "cache");
  const target = path.join(dir, key + ".webp");
  try { return await readFile(target); } catch {}
  const buffer = await sharp(source).rotate().resize({width,withoutEnlargement:true}).webp({quality:82}).toBuffer();
  const temporary = target + "." + randomUUID();
  try {
    await mkdir(dir,{recursive:true});
    await writeFile(temporary,buffer);
    await rename(temporary,target);
  } catch {
    // The rendered image is already available if the cache is read-only or full.
    await unlink(temporary).catch(()=>{});
  }
  return buffer;
}
export async function addPhoto(name: string, bytes: Buffer) {
  if (name.toLowerCase()==="logo.jpeg") throw new Error("Reserved studio logo filename.");
  if (!validName(name) || name.length > 150) throw new Error("Use a JPG, PNG or WebP filename under 150 characters.");
  const format = /\.png$/i.test(name) ? "png" : /\.webp$/i.test(name) ? "webp" : "jpeg";
  const image = sharp(bytes, {limitInputPixels:80_000_000, failOn:"warning"});
  const info = await image.metadata();
  if (info.format !== format || (info.pages ?? 1) > 1) throw new Error("Choose a single photograph matching its file extension.");
  // Decode all pixels and strip embedded metadata before serving an admin upload.
  const cleaned = await image.rotate().toFormat(format, {quality:95}).toBuffer();
  if (imageKitEnabled()) {
    await uploadAsset(name,cleaned);
    await waitForGalleryIndex(name,true);
    return;
  }
  await mkdir(series,{recursive:true});
  const temp = path.join(series, "." + randomUUID());
  await writeFile(temp, cleaned, {flag:"wx"});
  try { await link(temp,path.join(series,name)); } finally { await unlink(temp); }
}
export async function removePhoto(name: string, expected: string) {
  if (imageKitEnabled() && /\.(mp4|webm)$/i.test(name)) return archiveAsset(name,expected);
  if (!validName(name) || name.toLowerCase()==="logo.jpeg") return false;
  if (imageKitEnabled()) return archiveAsset(name,expected);
  const file = path.join(series,name);
  if (version(await stat(file)) !== expected) return false;
  const trash = path.join(privateDir,"removed");
  await mkdir(trash,{recursive:true});
  await rename(file,path.join(trash,randomUUID() + "-" + name));
  metadata.delete(name);
  return true;
}

