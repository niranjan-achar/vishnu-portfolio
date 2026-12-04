"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { media,type Photo } from "../lib/photo";
import { prepareUpload } from "./prepare-upload";
const headers={"x-photobook":"admin"};
export default function Admin({authenticated,photos,cloud}:{authenticated:boolean;photos:Photo[];cloud:boolean}) {
  const router=useRouter();
  const [password,setPassword]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const [deleting,setDeleting]=useState<string|null>(null);
  async function action(operation:()=>Promise<string>) {
    setBusy(true);setMessage("");
    try {setMessage(await operation());router.refresh();}
    catch(error){setMessage(error instanceof Error?error.message:"Please try again.");router.refresh();}
    finally{setBusy(false);}
  }
  async function send(url:string,method:string,body?:BodyInit) {
    const r=await fetch(url,{method,body,headers});
    if(!r.ok)throw new Error((await r.text()) || "Your session expired. Please sign in again.");
  }
  return authenticated?<><div className="admin-title"><h1>Gallery <em>studio.</em></h1><button className="button outline" disabled={busy} onClick={()=>action(async()=>{await send("/api/admin/session","DELETE");return "";})}>Sign out</button></div>
    <p>Add or remove photographs from Selected work. Filenames determine their display order.</p>
    <label className="upload">Add photographs <small>JPG, PNG or WebP · up to 32 MB each</small>
      <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{
        const files=Array.from(e.target.files??[]);e.target.value="";
        if(!files.length)return;
        action(async()=>{
          let count=0;const errors:string[]=[];
          for(const f of files) {
            try {
              if(f.size>32*1024*1024)throw new Error("Exceeds 32 MB.");
              const body=cloud?await prepareUpload(f):f;
              await send("/api/admin/photos?name="+encodeURIComponent(f.name),"POST",body);
              count++;
            }
            catch(err){errors.push(f.name+" — "+(err as Error).message);}
          }
          return count+" added. "+errors.join(" ");
        });
      }}/>
    </label><p role="status">{busy?"Saving changes…":message}</p>
    <div className="admin-photos">{photos.map(p=><article key={p.name}><img src={media(p,480)} alt={p.title} loading="lazy"/><strong>{p.name}</strong>
      {deleting===p.name?<div><p>Remove this photo from the gallery?</p><button disabled={busy} onClick={()=>action(async()=>{
        await send("/api/admin/photos?name="+encodeURIComponent(p.name)+"&v="+p.version,"DELETE");setDeleting(null);return p.name+" removed.";
      })}>Confirm removal</button> <button disabled={busy} onClick={()=>setDeleting(null)}>Cancel</button></div>:<button disabled={busy} onClick={()=>setDeleting(p.name)}>Remove</button>}
    </article>)}</div></>:<div className="signin"><p className="kicker"><i/> Photographer access</p><h1>Studio <em>sign-in.</em></h1>
    <form onSubmit={e=>{e.preventDefault();action(async()=>{await send("/api/admin/session","POST",password);setPassword("");return "";});}}>
      <label>Admin password<input required autoComplete="current-password" type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <button className="button primary" disabled={busy}>{busy?"Signing in…":"Sign in"}</button><p role="status">{message}</p>
    </form></div>;
}
