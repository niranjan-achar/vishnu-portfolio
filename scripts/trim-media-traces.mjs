import {readdir,readFile,writeFile} from "node:fs/promises";
import path from "node:path";

// Vercel packages each server entry using its emitted Next.js file trace.
const output=path.resolve(".next");
const series=path.resolve("public/portfolio/series")+path.sep;
const portfolio=path.resolve("public/portfolio")+path.sep;
for(const entry of await readdir(output,{recursive:true})){
  if(!entry.endsWith(".nft.json"))continue;
  const file=path.join(output,entry);
  const trace=JSON.parse(await readFile(file,"utf8"));
  const keep=trace.files.filter(relative=>{
    const absolute=path.resolve(path.dirname(file),relative);
    return !(absolute.startsWith(series)&&/\.(?:jpe?g|webp|png)$/i.test(absolute)
      || absolute.startsWith(portfolio)&&absolute.endsWith(".pdf"));
  });
  if(keep.length!==trace.files.length)await writeFile(file,JSON.stringify({...trace,files:keep}));
}
