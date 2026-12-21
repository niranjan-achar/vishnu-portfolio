import {createHmac,randomUUID} from "node:crypto";
import {mkdir,rename,writeFile,open,unlink} from "node:fs/promises";
import path from "node:path";
import {Readable} from "node:stream";
import {api,imageKitEnabled} from "../../../../lib/imagekit";
import {readLimited,sameSite,signedIn} from "../../../../lib/admin";

const folder="/vishnu-portfolio/documents";
const published="published-portfolio-pdf";
const fileName="vishnu-shetty-resume.pdf";
const local=path.join(process.cwd(),".photobook",fileName);
const legacy=path.join(path.dirname(local),"portfolio.pdf");
const currentPath=/^\/vishnu-portfolio\/documents\/[a-f0-9-]{36}\/vishnu-shetty-resume\.pdf$/;
const legacyPath=/^\/vishnu-portfolio\/documents\/portfolio-[a-f0-9-]{36}\.pdf$/;
type DocumentAsset={filePath:string,fileId:string,url:string,createdAt:string,tags?:string[]};
async function portfolios(){
  const query=new URLSearchParams({searchQuery:JSON.stringify(published)+" IN tags",limit:"100",sort:"DESC_CREATED"});
  const files:DocumentAsset[]=await (await api("https://api.imagekit.io/v1/files?"+query)).json();
  return files.filter(f=>f.tags?.includes(published)&&(currentPath.test(f.filePath)||legacyPath.test(f.filePath)));
}
const noCache={"Cache-Control":"no-store"};
function redirect(url:string){return new Response(null,{status:302,headers:{...noCache,Location:url}});}
async function authorized(req:Request){return sameSite(req)&&await signedIn();}
export async function GET(){
  if(imageKitEnabled()){
    try{
      const [file]=await portfolios();
      if(file)return redirect(file.url);
    }catch{console.warn("Portfolio lookup failed. Using bundled PDF.");}
  }else{
    for(const source of [local,legacy])try{
      const file=await open(source,"r");
      return new Response(Readable.toWeb(file.createReadStream()) as ReadableStream,{headers:{...noCache,"Content-Type":"application/pdf","Content-Disposition":`inline; filename="${fileName}"`}});
    }catch(e){if((e as NodeJS.ErrnoException).code!=="ENOENT")throw e;}
  }
  return process.env.PORTFOLIO_RESUME_URL?redirect(process.env.PORTFOLIO_RESUME_URL):new Response("Portfolio PDF coming soon.",{status:404});
}
export async function POST(req:Request){
  if(!await authorized(req))return new Response("Sign in again.",{status:401});
  if(!imageKitEnabled())return new Response("ImageKit is not configured.",{status:503});
  const token=randomUUID(),expire=Math.floor(Date.now()/1000)+300;
  const signature=createHmac("sha1",process.env.IMAGEKIT_PRIVATE_KEY!).update(token+expire).digest("hex");
  if(!process.env.IMAGEKIT_PUBLIC_KEY)return new Response("Set IMAGEKIT_PUBLIC_KEY to enable direct PDF uploads.",{status:503});
  const video=new URL(req.url).searchParams.get("video");
  if(video && !/^[a-zA-Z0-9_-]{1,100}\.(mp4|webm)$/i.test(video))return new Response("Invalid video filename.",{status:400});
  return Response.json({token,expire:String(expire),signature,publicKey:process.env.IMAGEKIT_PUBLIC_KEY,folder:video?"/vishnu-portfolio/series":folder+"/"+token,fileName:video||fileName,useUniqueFileName:"false",overwriteFile:"false"},{headers:noCache});
}
export async function PUT(req:Request){
  if(!await authorized(req))return new Response("Sign in again.",{status:401});
  if(imageKitEnabled()){
    const id=new URL(req.url).searchParams.get("id")??"";
    if(!/^[a-f0-9]{24}$/i.test(id))return new Response("Invalid upload.",{status:400});
    const asset=await (await api("https://api.imagekit.io/v1/files/"+id+"/details")).json();
    if(!currentPath.test(asset.filePath))return new Response("Invalid portfolio file.",{status:400});
    const probe=await fetch(asset.url,{headers:{Range:"bytes=0-4"},cache:"no-store"});
    const reader=probe.body?.getReader();
    const head=reader?await reader.read():undefined;
    await reader?.cancel();
    if(!probe.ok||Buffer.from(head?.value??[]).subarray(0,5).toString()!=="%PDF-")return new Response("The uploaded PDF could not be opened.",{status:422});
    const previous=await portfolios();
    if(previous.some(f=>Date.parse(f.createdAt)>Date.parse(asset.createdAt)))return new Response("A newer PDF is already live.",{status:409});
    await api("https://api.imagekit.io/v1/files/"+id+"/details",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({tags:[published]})});
    try{
      for(const old of previous){
        if(old.fileId!==id && Date.parse(old.createdAt)<Date.parse(asset.createdAt)){
          await api("https://api.imagekit.io/v1/files/"+old.fileId,{method:"DELETE"});
        }
      }
    }catch{return new Response("New PDF published, but an older PDF could not be deleted.",{status:502});}
  }else{
    if(process.env.VERCEL)return new Response("Configure ImageKit for persistent PDF uploads.",{status:503});
    const bytes=await readLimited(req,100*1024*1024);
    if(!bytes)return new Response("Choose a PDF under 100 MB.",{status:413});
    if(bytes.subarray(0,5).toString()!=="%PDF-")return new Response("Choose a valid PDF.",{status:422});
    await mkdir(path.dirname(local),{recursive:true});
    const tmp=local+"."+randomUUID();await writeFile(tmp,bytes);await rename(tmp,local);
    await unlink(legacy).catch(e=>{if(e.code!=="ENOENT")throw e;});
  }
  return new Response(null,{status:204});
}

