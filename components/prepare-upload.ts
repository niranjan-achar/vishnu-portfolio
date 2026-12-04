// A small upload body fits through Vercel Functions. Larger originals stay on the device.
export async function prepareUpload(file:File):Promise<Blob> {
  const targetBytes=3_800_000;
  if(file.size<=targetBytes)return file;
  const ext=file.name.split(".").pop()?.toLowerCase();
  const mime=ext==="png"?"image/png":ext==="webp"?"image/webp":"image/jpeg";
  const bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});
  try {
    if(bitmap.width*bitmap.height>80_000_000)throw new Error("Choose a photograph under 80 megapixels.");
    const canvas=document.createElement("canvas");
    const context=canvas.getContext("2d");
    if(!context)throw new Error("Could not prepare the photograph. Try a smaller export.");
    let scale=Math.min(1,3000/Math.max(bitmap.width,bitmap.height));
    while(true) {
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,mime,0.92));
      if(!blob || blob.type!==mime)throw new Error("Your browser could not export this format. Try a smaller file.");
      if(blob.size<=targetBytes)return blob;
      scale*=0.8;
    }
  } finally { bitmap.close(); }
}
