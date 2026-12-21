import Brand from "../components/Brand";
import Gallery from "../components/Gallery";
import Motion from "../components/Motion";
import Menu from "../components/Menu";
import {prints} from "../lib/prints";
import ContactIcons from "../components/ContactIcons";
import { media } from "../lib/photo";
export const dynamic="force-dynamic";
const whatsapp="https://wa.me/917090990210?text="+encodeURIComponent("Hi Vishnu, I saw your photography portfolio and would love to enquire about a shoot.");
export default async function Home() {
  const {photos,cover,inset,hasInset,about,groups}=await prints();
  const library=new Map(photos.map(p=>[p.version,p]));


  return <main id="top">
    <a className="skip" href="#work">Skip to photographs</a>
    <header className="mast wrap"><Brand/><Menu/></header>
    <section className="hero wrap" aria-labelledby="cover-title">
      <div className="hero-copy">
        {/* <div className="kicker"><i/> Photographer’s portfolio</div> */}
        <h2 id="cover-title">The Art of<br/><em>Seeing</em><br/>Differently<span>.</span></h2>
        <p className="hero-by">Photographs by Vishnu Shetty</p>
        <div className="hero-actions"><a className="button primary" href="/resume" target="_blank" rel="noopener">View my Portfolio</a></div><ContactIcons whatsapp={whatsapp}/>
      </div>
      <div className="hero-art">
        <div className="mount"><div className="cover-mat"><img className="cover" src={media(cover,1200)} alt={cover.title} width={cover.width} height={cover.height} fetchPriority="high"/><div className="tissue"/></div></div>
        {hasInset&&<div className="small-print"><img src={media(inset,480)} width={inset.width} height={inset.height} alt={inset.title}/></div>}
      </div>
    </section>
    <div id="work">{groups.map(group=>{const items=group.items.flatMap(id=>library.get(id)??[]);if(group.hidden||!items.length)return null;return <section key={group.id} className="work wrap section">
      <div className="section-head">
        <div><p className="kicker"><i/> The gallery</p><h2>{group.id==="featured"?<>Selected <em>work</em></>:<em>{group.title}</em>}</h2></div>
        {/* <span className="count">{photos.length} photographs</span> */}
        </div>
          <Gallery photos={items}/></section>})}</div>

    <section id="about" className="about wrap section" data-reveal>
      {about&&<figure className="about-portrait"><img src={media(about,1200)} alt="Vishnu Shetty" loading="lazy" width="960" height="1280"/></figure>}
      <div><p className="kicker"><i/> About the photographer</p><h2>Hi, I’m<br/><em>Vishnu Shetty.</em></h2>
        <p>I’m a photographer passionate about portrait, food, street, product, fashion, and advertising photography, with a love for telling stories through portraits.</p><p>I’m always seeking new perspectives and unique ways to express myself through images.</p>
        <a href="/resume" target="_blank" rel="noopener" className="button outline">View My Portfolio <small>PDF</small></a>
      </div>
    </section>
    <section className="contact" id="contact">

    <div className="wrap contact-inner"><div><p className="kicker"><i /> Get in touch</p><h2>Let’s connect and create<br /><em>something beautiful!</em></h2></div>
      <div className="contacts"><a className="button cream" href="https://www.instagram.com/vish_o_graphy/" target="_blank" rel="noopener">View me on Instagram</a><a className="button light" href={whatsapp} target="_blank" rel="noopener">Message on WhatsApp</a><a className="button light" href="tel:+917090990210">Call at +91 70909 90210</a>
        <a className="button light" href="mailto:Pvishnushetty651@gmail.com">Mail me</a>
      </div>
    </div></section>
    <footer className="wrap"><span>© {new Date().getFullYear()} Vishnu Shetty</span><a href="#top">Back to top</a></footer>
    <Motion/>
  </main>;
}






