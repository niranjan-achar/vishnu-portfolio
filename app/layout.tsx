import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/dm-sans/wght.css";
import "./style.css";
import type { Metadata } from "next";

export const metadata:Metadata = {
  title:"Vishnu Shetty — Photography",
  description:"Portraits, people and celebrations through the lens of Vishnu Shetty. Explore selected photographs and get in touch."
};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
