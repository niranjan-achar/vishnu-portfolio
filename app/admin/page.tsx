import { prints } from "../../lib/prints";
import { signedIn } from "../../lib/admin";
import Admin from "../../components/Admin";
import { imageKitEnabled } from "../../lib/imagekit";
export const dynamic="force-dynamic";
export const metadata={title:"Studio admin — Vishnu Shetty",robots:{index:false,follow:false}};
export default async function Page() {
  const authenticated=await signedIn();
  const state=authenticated?await prints():null;
  return <main className="studio wrap">
    <Admin about={state?.about} groups={state?.groups??[]} authenticated={authenticated} photos={state?.photos??[]} cover={state?.cover} inset={state?.inset} cloud={imageKitEnabled()}/></main>;
}

