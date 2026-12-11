import {createHmac,randomUUID} from "node:crypto";
import {mkdir,rename,writeFile,open} from "node:fs/promises";
import path from "node:path";
import {Readable} from "node:stream";
import {api,imageKitEnabled} from "../../../../lib/imagekit";
import {readLimited,sameSite,signedIn} from "../../../../lib/admin";

const folder="/vishnu-portfolio/documents";
const published="published-portfolio-pdf";
const local=path.join(process.cwd(),".photobook","portfolio.pdf");
const noCache={"Cache-Control":"no-store"};
function redirect(url:string){return new Response(null,{status:302,headers:{...noCache,Location:url}});}
async function authorized(req:Request){return sameSite(req)&&await signedIn();}
export async function GET(){
  if(imageKitEnabled()){
    const query=new URLSearchParams({path:folder+"/",searchQuery:JSON.stringify(published)+" IN tags",type:"file",limit:"1",sort:"DESC_CREATED"});
    const [file]=await (await api("https://api.imagekit.io/v1/files?"+query)).json();
    if(file)return redirect(file.url);
  }else{
    try{
      const file=await open(local,"r");
      return new Response(Readable.toWeb(file.createReadStream()) as ReadableStream,{headers:{...noCache,"Content-Type":"application/pdf","Content-Disposition":"inline"}});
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
  return Response.json({token,expire:String(expire),signature,publicKey:process.env.IMAGEKIT_PUBLIC_KEY,folder,fileName:"portfolio-"+token+".pdf",useUniqueFileName:"false",overwriteFile:"false"},{headers:noCache});
}
export async function PUT(req:Request){
  if(!await authorized(req))return new Response("Sign in again.",{status:401});
  if(imageKitEnabled()){
    const id=new URL(req.url).searchParams.get("id")??"";
    if(!/^[a-f0-9]{24}$/i.test(id))return new Response("Invalid upload.",{status:400});
    const asset=await (await api("https://api.imagekit.io/v1/files/"+id+"/details")).json();
    if(asset.filePath!==folder+"/"+asset.name||!/^portfolio-[a-f0-9-]+\.pdf$/i.test(asset.name))return new Response("Invalid portfolio file.",{status:400});
    const probe=await fetch(asset.url,{headers:{Range:"bytes=0-4"},cache:"no-store"});
    const reader=probe.body?.getReader();
    const head=reader?await reader.read():undefined;
    await reader?.cancel();
    if(!probe.ok||Buffer.from(head?.value??[]).subarray(0,5).toString()!=="%PDF-")return new Response("The uploaded PDF could not be opened.",{status:422});
    await api("https://api.imagekit.io/v1/files/"+id+"/details",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({tags:[published]})});
  }else{
    if(process.env.VERCEL)return new Response("Configure ImageKit for persistent PDF uploads.",{status:503});
    const bytes=await readLimited(req,100*1024*1024);
    if(!bytes)return new Response("Choose a PDF under 100 MB.",{status:413});
    if(bytes.subarray(0,5).toString()!=="%PDF-")return new Response("Choose a valid PDF.",{status:422});
    await mkdir(path.dirname(local),{recursive:true});
    const tmp=local+"."+randomUUID();await writeFile(tmp,bytes);await rename(tmp,local);
  }
  return new Response(null,{status:204});
}

