export default function ContactIcons({whatsapp}:{whatsapp:string}){
  const links=[
    ["Instagram","https://www.instagram.com/vish_o_graphy/",<g key="ig"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r=".6"/></g>],
    ["WhatsApp",whatsapp,<g key="wa"><path d="M3 21l1.3-4.7A9.3 9.3 0 1 1 8 20Z"/><path fill="currentColor" stroke="none" d="M8 7q1-1 1.8.4l1 2q.2.5-1 1.7 1 2.2 3.5 3l1.2-1.4 2.7 1.3q.7 2.6-2.7 2.8-6-1.6-7.4-7Q7 8 8 7"/></g>],
    ["Call Vishnu","tel:+917090990210",<path key="call" d="M4 3h4l2 5-2.5 2.5a15 15 0 0 0 6 6L16 14l5 2v4q0 2-4 1A20 20 0 0 1 3 7Q2 3 4 3Z"/>],
    ["Email Vishnu","mailto:Pvishnushetty651@gmail.com",<g key="mail"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></g>]
  ] as const;
  return <div className="quick-links">{links.map(([name,url,icon])=><a key={name} aria-label={name} href={url} target={url.startsWith("https")?"_blank":undefined} rel="noopener"><svg aria-hidden width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill="none">{icon}</svg></a>)}</div>
}
