import type {Group} from "../../../../lib/photo";
import {readOrder} from "../../../../lib/order";
import * as portfolio from "../portfolio/handler";
import * as photos from "../photos/handler";
import * as session from "../session/handler";
import * as print from "../print/handler";
import {sameSite,signedIn,readLimited} from "../../../../lib/admin";
import {saveOrder} from "../../../../lib/order";
import {gallery} from "../../../../lib/gallery";

type Context={params:Promise<{action:string}>};
async function dispatch(req:Request,ctx:Context){
  const {action}=await ctx.params;
  if(action==="portfolio"){
    if(req.method==="GET")return portfolio.GET();
    if(req.method==="POST")return portfolio.POST(req);
    if(req.method==="PUT")return portfolio.PUT(req);
  }
  if(action==="photos" && req.method==="POST")return photos.POST(req);
  if(action==="photos" && req.method==="DELETE")return photos.DELETE(req);
  if(action==="session" && req.method==="POST")return session.POST(req);
  if(action==="session" && req.method==="DELETE")return session.DELETE(req);
  if(action==="print" && req.method==="PUT")return print.PUT(req);
  if(action==="categories" && req.method==="PUT"){
    if(!sameSite(req)||!await signedIn())return new Response("Sign in again.",{status:401});
    const bytes=await readLimited(req,1000000);
    if(!bytes)return new Response("Category data too large.",{status:413});
    const invalid=()=>new Response("Check category names and media, then refresh.",{status:400});
    let groups:Group[];
    try{groups=JSON.parse(bytes.toString());}catch{return invalid();}
    const library=await gallery();
    const ids=new Set(library.map(p=>p.version));
    if(!Array.isArray(groups)||groups[0]?.id!=="featured"||new Set(groups.map(g=>g?.id)).size!==groups.length)return invalid();
    for(const g of groups){
      if(!g||typeof g.id!=="string"||typeof g.title!=="string"||!g.title.trim()||g.title.length>80||typeof g.hidden!=="boolean"||!Array.isArray(g.items)||new Set(g.items).size!==g.items.length||g.items.some(id=>!ids.has(id)))return invalid();
    }
    await saveOrder(groups,"categories");
    return new Response(null,{status:204});
  }
  if(action==="assign" && req.method==="POST"){
    if(!sameSite(req)||!await signedIn())return new Response("Sign in again.",{status:401});
    const q=new URL(req.url).searchParams;
    const groups:Group[]=await readOrder<Group[]>("categories");
    if(!groups.length)return new Response(null,{status:204});
    const group=groups.find(g=>g.id===q.get("group"));
    if(!group)return new Response("Category changed. Assign from library.",{status:409});
    for(const ms of [0,400,1000,2000,3000]){
      if(ms)await new Promise(r=>setTimeout(r,ms));
      const item=(await gallery()).find(p=>p.name===q.get("name"));
      if(item){
        if(!group.items.includes(item.version)){group.items.push(item.version);await saveOrder(groups,"categories");}
        return new Response(null,{status:204});
      }
    }
    return new Response("Uploaded. Refresh and assign from library after indexing.",{status:409});
  }
  if(action==="order" && req.method==="PUT"){
    if(!sameSite(req)||!await signedIn())return new Response("Sign in again.",{status:401});
    const bytes=await readLimited(req,128000);
    let names:unknown;
    try{names=JSON.parse(bytes?.toString()??"");}catch{return new Response("Invalid order.",{status:400});}
    const existing=new Set((await gallery()).map(p=>p.name));
    if(!Array.isArray(names)||names.length!==existing.size||new Set(names).size!==names.length||!names.every(n=>existing.has(n)))return new Response("Gallery changed. Refresh and edit the order again.",{status:409});
    await saveOrder(names);return new Response(null,{status:204});
  }
  return new Response(null,{status:404});
}
export {dispatch as GET,dispatch as POST,dispatch as PUT,dispatch as DELETE};

