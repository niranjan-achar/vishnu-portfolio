import Brand from "../components/Brand";
import Gallery from "../components/Gallery";
import Motion from "../components/Motion";
import Menu from "../components/Menu";
import {prints} from "../lib/prints";
import { portfolioFile } from "../lib/gallery";
import { media } from "../lib/photo";
export const dynamic="force-dynamic";
const whatsapp="https://wa.me/917090990210?text="+encodeURIComponent("Hi Vishnu, I saw your photography portfolio and would love to enquire about a shoot.");
export default async function Home() {
  const [{photos,cover,inset,hasInset},resume,about] = await Promise.all([prints(),
    portfolioFile("vishnu-shetty-resume.pdf","series/vishnu-shetty-resume.pdf","about/vishnu-shetty-resume.pdf"),portfolioFile("about/hero-2.jpeg","hero/hero-2.jpeg")]);

  return <main id="top">
    <a className="skip" href="#work">Skip to photographs</a>
    <header className="mast wrap"><Brand/><Menu/></header>
    <section className="hero wrap" aria-labelledby="cover-title">
      <div className="hero-copy"><div className="kicker"><i/> Photographer’s portfolio</div>
        <h2 id="cover-title">The Art of<br/><em>Seeing</em><br/>Differently<span>.</span></h2>
        <p className="hero-by">Photographs by Vishnu Shetty</p>
        <div className="hero-actions"><a className="button primary" href={resume?"/resume":"#work"} target={resume?"_blank":undefined} rel="noopener">View my Portfolio</a><a className="button outline" href="#contact">Contact me</a></div>
      </div>
      <div className="hero-art">
        <div className="mount"><div className="cover-mat"><img className="cover" src={media(cover,1200)} alt={cover.title} width={cover.width} height={cover.height} fetchPriority="high"/><div className="tissue"/></div></div>
        {hasInset&&<div className="small-print"><img src={media(inset,480)} width={inset.width} height={inset.height} alt={inset.title}/></div>}
      </div>
    </section>
    <section className="work wrap section" id="work">
      <div className="section-head">
        <div><p className="kicker"><i/> The gallery</p><h2>Selected <em>work</em></h2></div>
        {/* <span className="count">{photos.length} photographs</span> */}
        </div>
          <Gallery photos={photos}/></section>

    <section id="about" className="about wrap section" data-reveal>
      {about&&<figure className="about-portrait"><img src={about} alt="Vishnu reviewing a photograph on his camera" loading="lazy" width="960" height="1280"/></figure>}
      <div><p className="kicker"><i/> About the photographer</p><h2>Hi, I’m<br/><em>Vishnu Shetty.</em></h2>
        <p>I’m a photographer passionate about portrait, food, street, product, fashion, and advertising photography, with a love for telling stories through portraits.</p><p>I’m always seeking new perspectives and unique ways to express myself through images.</p>
        {resume?<a href="/resume" target="_blank" rel="noopener" className="button outline">View My Portfolio <small>PDF</small></a>:<div className="resume-pending"><button disabled className="button outline">View My Portfolio</button><small>Résumé PDF coming soon</small></div>}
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



