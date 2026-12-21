import {readOrder} from "./order";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { gallery,portfolioFile } from "./gallery";
import { imageKitEnabled, listAssets, uploadAsset } from "./imagekit";
import type { Photo,Group } from "./photo";

const folder="/vishnu-portfolio/edits";
export const editDirectory=path.join(process.cwd(),".photobook","edits");
const key=(id:string)=>createHash("sha256").update(id).digest("hex").slice(0,32);
const photoKey=(p:Photo)=>key("gallery/"+p.name+"/"+p.version);
export async function prints(){
  const cloud=imageKitEnabled();
  const [photos,order,files]=await Promise.all([gallery(),readOrder(),cloud?listAssets(folder).then(a=>a.map(f=>f.name)):
    readdir(editDirectory).catch((e:NodeJS.ErrnoException)=>{if(e.code==="ENOENT")return [];throw e;})]);
  const latest=new Map<string,string>();
  for(const file of files.sort())latest.set(file.split("_")[0],file);
  function edited(p:Photo,id:string){
    const file=latest.get(id);
    if(!file)return p;
    const [width,height]=file.split("_")[2].split("x").map(Number);
    const imageUrl=cloud?process.env.IMAGEKIT_URL_ENDPOINT!.replace(/\/+$/,"")+folder+"/"+file:"/edits/"+file;
    return {...p,width,height,imageUrl,editVersion:file};
  }
  const ranks=new Map(order.map((name,i)=>[name,i]));
  photos.sort((a,b)=>(ranks.get(a.name)??Infinity)-(ranks.get(b.name)??Infinity));
  const images=photos.map(p=>edited(p,photoKey(p)));
  const cover:Photo={name:"cover",title:"Cover photograph",version:"cover",width:960,height:1280,imageUrl:"/portfolio/hero/hero-1.jpeg"};
  const inset=images.find(p=>p.name==="5.JPG")??images.find(p=>!p.video);
  const about=edited({...cover,name:"about",title:"About me",version:"about",imageUrl:await portfolioFile("about/hero-2.jpeg","hero/hero-2.jpeg")??cover.imageUrl},key("about"));
  const groups=await readOrder<Group[]>("categories");
  const ids=new Set(images.map(p=>p.version));
  for(const group of groups)group.items=group.items.filter(id=>ids.has(id));
  if(!groups.length) (groups as Group[]).push({id:"featured",title:"Selected work",hidden:false,items:images.map(p=>p.version)});
  return {about,groups:groups as Group[],photos:images,cover:edited(cover,key("cover")),inset:edited(inset??{...cover,name:"inset",title:"Inset photograph"},key("inset")),hasInset:!!inset||latest.has(key("inset"))};
}
export async function savePrint(slot:string,name:string,expected:string,bytes:Buffer){
  const state=await prints();
  const p=slot==="about"?state.about:slot==="cover"?state.cover:slot==="inset"?state.inset:slot==="gallery"?state.photos.find(p=>p.name===name):undefined;
  if(!p || (p.editVersion??p.version)!==expected)return false;
  const id=slot==="gallery"?photoKey(p):key(slot);
  const {data,info}=await sharp(bytes,{limitInputPixels:80_000_000}).rotate().resize({width:3000,height:3000,fit:"inside",withoutEnlargement:true}).jpeg({quality:93}).toBuffer({resolveWithObject:true});
  const file=id+"_"+Date.now()+"_"+info.width+"x"+info.height+"_"+randomUUID()+".jpg";
  if(imageKitEnabled()){
    await uploadAsset(file,data,[],folder);
    for(const delay of [200,600,1200,2400]){
      await new Promise(r=>setTimeout(r,delay));
      if((await listAssets(folder)).some(a=>a.name===file))break;
    }
  }else{
    await mkdir(editDirectory,{recursive:true});
    await writeFile(path.join(editDirectory,file),data,{flag:"wx"});
  }
  return true;
}

