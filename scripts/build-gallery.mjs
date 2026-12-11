import {writeFile,mkdir} from "node:fs/promises";
import {localGallery} from "../lib/gallery.ts";
const photos=(await localGallery()).map(p=>({...p,imageUrl:"/portfolio/series/"+encodeURIComponent(p.name)}));
await mkdir(".photobook",{recursive:true});
await writeFile(".photobook/deployed-gallery.json",JSON.stringify(photos));
