import {readFile} from "node:fs/promises";
import path from "node:path";
import {editDirectory} from "../../../lib/prints";
export async function GET(_:Request,{params}:{params:Promise<{file:string}>}){
  const {file}=await params;
  if(!/^[a-f0-9]{32}_\d+_\d+x\d+_[a-f0-9-]{36}\.jpg$/.test(file))return new Response(null,{status:404});
  try{return new Response(new Uint8Array(await readFile(path.join(editDirectory,file))),{headers:{"Content-Type":"image/jpeg","Cache-Control":"public,max-age=31536000,immutable"}});}
  catch{return new Response(null,{status:404});}
}
