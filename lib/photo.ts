export type Group={id:string;title:string;hidden:boolean;items:string[]};
export type Photo = {
  video?:boolean;
  name: string;
  version: string;
  width: number;
  height: number;
  title: string;
  imageUrl?: string;
  editVersion?: string;
};

export function media(photo: Photo, width: number) {
  if (photo.imageUrl) {
    if(photo.imageUrl.startsWith("/"))return photo.imageUrl;
    const url = new URL(photo.imageUrl);
    url.searchParams.set("tr","w-"+Math.min(width,photo.width)+",q-82");
    url.searchParams.set("v",photo.version);
    return url.toString();
  }
  return "/media/" + encodeURIComponent(photo.name) + "?w=" + width + "&v=" + photo.version;
}
