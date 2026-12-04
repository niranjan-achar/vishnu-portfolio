import path from "node:path";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { localGallery, root } from "../lib/gallery.ts";
import { imageKitConfigured, listAssets, uploadAsset } from "../lib/imagekit.ts";

if (!imageKitConfigured()) throw new Error("Set the ImageKit credentials in .env.local before migrating.");
const photos = await localGallery();
const existing = new Map((await listAssets()).map(asset=>[asset.name,asset]));
for (const photo of photos) {
  const source = await readFile(path.join(root,"series",photo.name));
  const sourceTag = "source-"+createHash("sha256").update(source).digest("hex");
  const present = existing.get(photo.name);
  if (present) {
    if (!present.tags?.includes(sourceTag)) throw new Error("A different file already exists: "+photo.name);
    console.log("Already migrated",photo.name);
    continue;
  }
  // Bake in EXIF orientation and keep a larger master than the 1800px lightbox.
  const format = /\.png$/i.test(photo.name) ? "png" : /\.webp$/i.test(photo.name) ? "webp" : "jpeg";
  const bytes = await sharp(source).rotate().resize({width:3000,height:3000,fit:"inside",withoutEnlargement:true})
    .toFormat(format, format==="png" ? {} : {quality:92}).toBuffer();
  console.log("Sending",photo.name,"("+Math.round(bytes.length/1024)+" KiB)");
  await uploadAsset(photo.name,bytes,["vishnu-original",sourceTag]);
  console.log("Uploaded",photo.name);
}
