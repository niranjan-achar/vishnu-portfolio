export type Photo = {
  name: string;
  version: string;
  width: number;
  height: number;
  title: string;
};

export function media(photo: Photo, width: number) {
  return "/media/" + encodeURIComponent(photo.name) + "?w=" + width + "&v=" + photo.version;
}
