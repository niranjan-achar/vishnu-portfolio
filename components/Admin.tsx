"use client";
import Collections from "./Collections";
import type {Group} from "../lib/photo";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { media,type Photo } from "../lib/photo";
import { prepareUpload } from "./prepare-upload";
import PrintEditor,{type EditTarget} from "./PrintEditor";
const headers={"x-photobook":"admin"};
export default function Admin({authenticated,photos,cloud,cover,inset,about,groups}:{about?:Photo;groups:Group[];authenticated:boolean;photos:Photo[];cloud:boolean;cover?:Photo;inset?:Photo}) {
  const [editing,setEditing]=useState<EditTarget|null>(null);
  const [dirty,setDirty]=useState(false),[destination,setDestination]=useState("featured"),[revision,bump]=useState(0);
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
  return authenticated?<><div className="admin-title"><h1>Gallery <em>studio.</em></h1><button className="button outline" disabled={busy} onClick={()=>action(async()=>{await send("/api/admin/session","DELETE");window.location.replace("/");return "";})}>Sign out</button></div>
    {editing&&<PrintEditor target={editing} close={()=>setEditing(null)} saved={()=>{setEditing(null);setMessage("Photo updated.");router.refresh();}}/>}
    <h2 className="studio-section-title">Portfolio PDF</h2>
    <label className="upload-picker">Upload portfolio PDF<input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={e=>{
      const f=e.target.files?.[0];e.target.value="";if(!f)return;
      action(async()=>{
        if(await f.slice(0,5).text()!=="%PDF-")throw new Error("Choose a valid PDF.");
        const url="/api/admin/portfolio";
        if(cloud){
          const auth=await fetch(url,{method:"POST",headers});
          if(!auth.ok)throw new Error(await auth.text());
          const form=new FormData();
          for(const [k,v] of Object.entries(await auth.json()))form.set(k,String(v));
          form.set("file",f);
          const uploaded=await fetch("https://upload.imagekit.io/api/v1/files/upload",{method:"POST",body:form});
          const result=await uploaded.json();
          if(!uploaded.ok)throw new Error(result.message||"PDF upload failed.");
          await send(url+"?id="+encodeURIComponent(result.fileId),"PUT");
        }else await send(url,"PUT",f);
        return "Portfolio PDF updated.";
      });
    }}/></label> <a href="/resume" target="_blank" rel="noopener">View current PDF</a>
    <h2 className="studio-section-title">Homepage photos</h2>
    <div className="admin-photos hero-options">{([["cover",cover],["inset",inset],["about",about]] as const).map(([slot,p])=>p&&<article key={slot}><img src={media(p,480)} alt={p.title}/><strong>{slot==="cover"?"Main hero photo":slot==="about"?"About me":"Inset hero photo"}</strong><button onClick={()=>setEditing({slot,photo:p})}>Edit / replace</button></article>)}</div>
    <fieldset disabled={busy} style={{border:0,padding:0,minWidth:0}}>
      <Collections key={revision} groups={groups} photos={photos} dirty={setDirty} save={rows=>action(async()=>{
        await send("/api/admin/categories","PUT",JSON.stringify(rows));setDirty(false);bump(n=>n+1);setDestination("featured");return "Categories saved.";
      })}/>
    </fieldset>
    <h2 className="studio-section-title">Media library</h2>
    {dirty&&<p>Save or cancel category changes before uploading or deleting.</p>}
    <label>Upload to <select value={destination} disabled={dirty||busy} onChange={e=>setDestination(e.target.value)}>{groups.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select></label>
    <label className="upload-picker"><span>{cloud?"Upload photos or videos":"Upload photos"}</span>
      <input type="file" multiple accept={"image/jpeg,image/png,image/webp"+(cloud?",video/mp4,video/webm":"")} disabled={busy||dirty} onChange={e=>{
        const files=Array.from(e.target.files??[]);e.target.value="";
        if(!files.length)return;
        action(async()=>{
          let count=0;const errors:string[]=[];
          for(const f of files) {
            try {
              let filename=f.name;
              if(cloud&&/\.(mp4|webm)$/i.test(f.name)){
                filename=f.name.replace(/\.[^.]+$/,"").replace(/[^a-z0-9_-]/ig,"_").slice(0,100)+f.name.slice(f.name.lastIndexOf("."));
                const auth=await fetch("/api/admin/portfolio?video="+encodeURIComponent(filename),{method:"POST",headers});
                if(!auth.ok)throw new Error(await auth.text());
                const form=new FormData();
                for(const [k,v] of Object.entries(await auth.json()))form.set(k,String(v));
                form.set("file",f);
                const result=await fetch("https://upload.imagekit.io/api/v1/files/upload",{method:"POST",body:form});
                if(!result.ok)throw new Error((await result.json()).message||"Video upload failed.");
                filename=(await result.json()).name;
              }else{
              if(f.size>32*1024*1024)throw new Error("Exceeds 32 MB.");
              const body=cloud?await prepareUpload(f):f;
              await send("/api/admin/photos?name="+encodeURIComponent(f.name),"POST",body);
              }
              await send("/api/admin/assign?"+new URLSearchParams({name:filename,group:destination}),"POST");
              count++;
            }
            catch(err){errors.push(f.name+" — "+(err as Error).message);}
          }
          return count+" added. "+errors.join(" ");
        });
      }}/>
    </label><small className="upload-hint">JPG, PNG or WebP · up to 32 MB each{cloud?" · MP4 and WebM via ImageKit":""}</small><p role="status">{busy?"Saving changes…":message}</p>
    <div className="admin-photos">{photos.map(p=><article key={p.name}>{p.video?<video controls muted preload="metadata" src={p.imageUrl}/>:<img src={media(p,480)} alt={p.title} loading="lazy"/>}<strong>{p.name}</strong>
      {deleting===p.name?<div className="photo-actions"><button className="confirm-delete" disabled={busy} onClick={()=>action(async()=>{
        await send("/api/admin/photos?name="+encodeURIComponent(p.name)+"&v="+p.version,"DELETE");setDeleting(null);return p.name+" removed.";
      })}>Confirm delete</button> <button className="cancel-delete" disabled={busy} onClick={()=>setDeleting(null)}>Cancel</button></div>:<div className="photo-actions"><button disabled={busy||dirty} onClick={()=>setDeleting(p.name)}>Delete</button>{!p.video&&<button disabled={busy} onClick={()=>setEditing({slot:"gallery",photo:p})}>Crop</button>}</div>}
    </article>)}</div></>:<div className="signin"><p className="kicker"><i/> Photographer access</p><h1>Studio <em>sign-in.</em></h1>
    <form onSubmit={e=>{e.preventDefault();action(async()=>{await send("/api/admin/session","POST",password);setPassword("");return "";});}}>
      <label>Admin password<input required autoComplete="current-password" type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <button className="button primary" disabled={busy}>{busy?"Signing in…":"Sign in"}</button><p role="status">{message}</p>
    </form></div>;
}





