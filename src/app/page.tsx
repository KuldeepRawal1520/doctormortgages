import { HeroImage } from '@/components/hero-image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BadgeCheck, ClipboardCheck, House, ListChecks, MessageSquare, Route, ShieldCheck } from 'lucide-react'
import { BookingButton } from '@/components/booking-button'
import { SocialLinks } from '@/components/social-links'
import { approvedTestimonials, Testimonials } from '@/components/testimonials'
import { Card, Faq } from '@/components/blocks'
import { LeadForm } from '@/components/lead-form'
import { Button } from '@/components/ui/button'
import { business } from '@/config/business'
import { calculators } from '@/config/calculators'
import { articles, faqs, process as mortgageProcess, services } from '@/config/content'
import { publishedRates } from '@/config/rates'
import { leadReady } from '@/lib/lead-config'

const featured = [0,3,4,6,7,8,10]
const stepIcons = [MessageSquare,Route,ListChecks,ClipboardCheck]

export default function HomePage() {
  return <>
    <section className="hero"><div className="container hero-grid">
      <div className="hero-copy"><div className="eyebrow">Ontario mortgage guidance</div><h1>A clear path to <em>your next home.</em></h1><p>Make your next mortgage decision with a clear view of your options, from your first purchase to your next renewal.</p>
        <div className="actions"><BookingButton variant="lime"/><Button asChild variant="outline"><Link href="/rates">Explore mortgage rates <ArrowRight size={17}/></Link></Button><Link href="/apply" className="text-link">Apply now <ArrowUpRight size={16}/></Link></div>
        <div className="hero-note"><ShieldCheck size={18}/> Meet Patel · {business.brokerage}</div>
      </div>
      <HeroImage/>
    </div></section>
    <section className="rate-strip"><div className="container rate-preview"><div><h2>Mortgage rates</h2><p>{publishedRates.some(rate=>rate.status==='illustrative')?'Illustrative rates only':'Brokerage-approved rates'}</p></div>{publishedRates.slice(0,3).map(rate=><div className="rate-mini" key={rate.id}><strong>{rate.value.toFixed(2)}%</strong><span>{rate.term}-year {rate.type.toLowerCase()}</span></div>)}<Link className="text-link" href="/rates">See rate table <ArrowUpRight size={16}/></Link></div></section>
    <section className="section"><div className="container"><div className="section-head"><div><h2>Find your next step.</h2><p>Explore the mortgage considerations that fit where you are today.</p></div><Link className="text-link" href="/mortgages">All mortgage topics <ArrowUpRight size={16}/></Link></div><div className="grid">{featured.map(index=>{const [id,title,description]=services[index];return <Card key={id} href={`/mortgages/${id}`} title={title} description={description} icon={House}/>})}</div></div></section>
    <section className="section tint"><div className="container split"><div><h2>Guidance at each decision.</h2><p>Compare the payment, upfront costs and flexibility of different mortgage options. Get clear on what to gather and what to ask before moving forward.</p><div className="actions"><Link className="text-link" href="/about">Get to know Meet <ArrowRight size={17}/></Link></div></div><div className="advisor-visual"><span className="advisor-mark" aria-hidden="true">MP</span><h3>Meet Patel</h3><p>{business.role} · Ontario</p><small>Professional portrait and biography pending approval</small><div className="advisor-social"><SocialLinks/></div></div></div></section>
    <section className="section"><div className="container"><div className="section-head"><h2>What to expect</h2></div><div className="steps">{mortgageProcess.map(([title,body],i)=>{const Icon=stepIcons[i];return <div className="step" key={title}><Icon size={24}/><h3>{title}</h3><p>{body}</p></div>})}</div></div></section>
    <section className="section tint"><div className="container"><div className="section-head"><div><h2>Run the numbers.</h2><p>See how your estimates change as you explore your options.</p></div><Link className="text-link" href="/tools">All calculators <ArrowUpRight size={16}/></Link></div><div className="grid">{calculators.map(({id,title,description,icon})=><Card key={id} href={`/tools/${id}`} title={title} description={description} icon={icon}/>)}</div></div></section>
    <section className="section"><div className="container"><div className="section-head"><h2>Specialized mortgage topics</h2></div><div className="grid">{[7,11,12].map(index=>{const [id,title,description]=services[index];return <Card key={id} href={`/mortgages/${id}`} title={title} description={description}/>})}</div></div></section>
    <section className="rate-strip"><div className="container section-head" style={{marginBottom:0}}><div><h2>Client testimonials</h2><Testimonials reviews={approvedTestimonials.slice(0,3)}/></div><Link href="/testimonials" className="text-link">Testimonials <ArrowUpRight size={16}/></Link></div></section>
    <section className="section"><div className="container"><div className="section-head"><h2>Learn at your own pace.</h2><Link href="/education" className="text-link">Education centre <ArrowUpRight size={16}/></Link></div><div className="grid">{articles.slice(0,3).map(([id,title,,description])=><Card key={id} href={`/education/${id}`} title={title} description={description}/>)}</div></div></section>
    <section className="section tint"><div className="container split"><h2>Frequently asked questions</h2><Faq items={faqs}/></div></section>
    <section className="section"><div className="container split"><div><div className="eyebrow">Contact Meet Patel</div><h2>Let’s talk mortgages.</h2><p>Have a question about a purchase, renewal or refinance?</p><div className="actions"><BookingButton variant="lime"/><Button asChild><a href={`tel:${business.telephone}`}>{business.phone}</a></Button><Link className="text-link" href="/contact"><BadgeCheck size={17}/> Contact information</Link></div></div><LeadForm enabled={leadReady()} mode="Consultation" siteKey={process.env.TURNSTILE_SITE_KEY}/></div></section>
  </>
}
