import {mkdir,readFile,rename,writeFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import path from "node:path";
import {api,imageKitEnabled,uploadAsset} from "./imagekit";
const folder="/vishnu-portfolio/order";
const file=path.join(process.cwd(),".photobook","order.json");

export async function readOrder():Promise<string[]>{
  if(!imageKitEnabled()){
    try{return JSON.parse(await readFile(file,"utf8"));}catch(e){if((e as NodeJS.ErrnoException).code==="ENOENT")return [];throw e;}
  }
  const q=new URLSearchParams({path:folder+"/",type:"file",sort:"DESC_CREATED",limit:"1"});
  const [latest]=await (await api("https://api.imagekit.io/v1/files?"+q)).json();
  if(!latest)return [];
  const response=await fetch(latest.url,{cache:"no-store"});
  if(!response.ok)throw new Error("Could not read the gallery order.");
  return response.json();
}
export async function saveOrder(names:string[]){
  const data=JSON.stringify(names);
  if(imageKitEnabled()){await uploadAsset(randomUUID()+".json",Buffer.from(data),[],folder);return;}
  await mkdir(path.dirname(file),{recursive:true});
  const temporary=file+"."+randomUUID();
  await writeFile(temporary,data);await rename(temporary,file);
}
