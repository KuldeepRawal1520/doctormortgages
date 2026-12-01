import Link from 'next/link'
import { ArrowUpRight, MapPin, Phone, Plus } from 'lucide-react'
import { business } from '@/config/business'
import { calculators } from '@/config/calculators'
import { services } from '@/config/content'
import { SocialLinks } from './social-links'
import { Navigation } from './navigation'

const groups = [
 {title:'Mortgages',href:'/mortgages',items:services.map(([id,title]) => ({title,href:`/mortgages/${id}`}))},
 {title:'Calculators',href:'/tools',items:calculators.map(({id,title}) => ({title,href:`/tools/${id}`}))},
 {title:'Resources',href:'/education',items:[{title:'Education centre',href:'/education'},{title:'Mortgage blog',href:'/blog'},{title:'Mortgage checklist',href:'/tools/mortgage-checklist'},{title:'Realtor financing sheet',href:'/tools/realtor-financing-sheet'},{title:'Renewal reminder',href:'/tools/renewal-reminder'},{title:'Mortgage glossary',href:'/tools/mortgage-glossary'},{title:'Mortgage document preparation',href:'/education/mortgage-documents'},{title:'Mortgage prepayment analyzer',href:'/tools/prepayment-analyzer'}]},
]
export const legal = [['privacy','Privacy policy'],['terms','Terms of use'],['disclaimer','Disclaimer'],['accessibility','Accessibility'],['licensing','Brokerage licensing'],['complaints','Complaints']] as const

export function Brand() {
  return <Link className="brand" href="/" aria-label={`${business.name} home`}><span className="brand-icon" aria-hidden="true"><Plus strokeWidth={3}/></span><span>doctor<span className="brand-second">mortgages</span><span className="brand-dot">.</span></span></Link>
}

export function Header() {
  return <><a className="skip" href="#main">Skip to content</a><div className="utility"><div className="container utility-inner"><span><MapPin size={14}/> Ontario, Canada</span><div className="utility-contact"><a href={`tel:${business.telephone}`}><Phone size={14}/> {business.phone}</a><SocialLinks/></div></div></div><header className="header"><div className="container header-inner"><Brand/><Navigation groups={groups}/></div></header></>
}

export function Footer() {
  return <footer className="footer"><div className="container">
    <div className="footer-grid">
      <div><Brand/><p>Canadian mortgage guidance from Meet Patel in Ontario.</p><p>{business.brokerage} · Brokerage #{business.brokerageLicence}<br/>{business.role} #{business.agentLicence}</p></div>
      <div><h2>Explore</h2><Link href="/mortgages">Mortgage options</Link><Link href="/rates">Mortgage rates</Link><Link href="/tools">Calculators</Link><Link href="/education">Education centre</Link><Link href="/about">Meet Patel</Link></div>
      <div><h2>Get in touch</h2><a href={`tel:${business.telephone}`}>{business.phone}</a><a href={`mailto:${business.email}`}>{business.email}</a><address>{business.address}</address><Link href="/contact">Contact and callback <ArrowUpRight size={14}/></Link><SocialLinks/><a href={business.youtube} target="_blank" rel="noopener noreferrer">YouTube</a></div>
      <div><h2>Site information</h2>{legal.map(([id,title]) => <Link key={id} href={`/legal/${id}`}>{title}</Link>)}</div>
    </div>
    <div className="footer-line">© {new Date().getFullYear()} {business.name}</div>
  </div></footer>
}
