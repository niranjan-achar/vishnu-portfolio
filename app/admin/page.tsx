import { gallery } from "../../lib/gallery";
import { signedIn } from "../../lib/admin";
import Admin from "../../components/Admin";
import { imageKitEnabled } from "../../lib/imagekit";
export const dynamic="force-dynamic";
export const metadata={title:"Studio admin — Vishnu Shetty",robots:{index:false,follow:false}};
export default async function Page() {
  const authenticated=await signedIn();
  return <main className="studio wrap"><a className="studio-home" href="/">Vishnu Shetty <em>/ Photography</em></a>
    <Admin authenticated={authenticated} photos={authenticated?await gallery():[]} cloud={imageKitEnabled()}/></main>;
}
