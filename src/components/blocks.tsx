import Link from 'next/link'
import { ArrowRight, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { Button } from './ui/button'

export function PageHero({title,description,parent}: {title:string,description:string,parent?:{title:string,href:string}}) {
  return <section className="page-hero"><div className="container"><nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Home</Link><span aria-hidden="true">/</span>{parent && <><Link href={parent.href}>{parent.title}</Link><span aria-hidden="true">/</span></>}<span aria-current="page">{title}</span></nav><h1>{title}</h1><p>{description}</p></div></section>
}

export function Card({href,title,description,icon:Icon}: {href:string,title:string,description:string,icon?:LucideIcon}) {
  return <Link className="card" href={href}>{Icon && <span className="card-icon"><Icon size={23}/></span>}<h3>{title}</h3><p>{description}</p><span className="card-arrow" aria-hidden="true"><ArrowUpRight size={20}/></span></Link>
}

export function Consultation() {
  return <section className="section"><div className="container consult"><div><h2>Talk through your mortgage options.</h2><p>Have a question about buying, renewing or using your home equity?</p></div><Button asChild variant="lime"><Link href="/contact">Contact Meet Patel <ArrowRight size={17}/></Link></Button></div></section>
}

export function Faq({items}: {items:readonly {q:string,a:string}[]}) {
  return <div className="faq">{items.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
}
