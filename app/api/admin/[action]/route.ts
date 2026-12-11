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

