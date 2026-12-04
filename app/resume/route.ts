import { readFile } from "node:fs/promises";
import path from "node:path";
import {portfolioFile} from "../../lib/gallery";
export async function GET() {
  try {
    const source=await portfolioFile("vishnu-shetty-resume.pdf","series/vishnu-shetty-resume.pdf","about/vishnu-shetty-resume.pdf");
    if (!source) return new Response(null,{status:404});
    const pdf=await readFile(path.join(process.cwd(),"public",source));
    return new Response(new Uint8Array(pdf),{headers:{"Content-Type":"application/pdf","Content-Disposition":'inline; filename="Vishnu-Shetty.pdf"'}});
  } catch { return new Response("The portfolio PDF has not been added yet.",{status:404}); }
}
