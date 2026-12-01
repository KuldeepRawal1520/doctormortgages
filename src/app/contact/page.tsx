import Link from 'next/link'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { PageHero } from '@/components/blocks'
import { LeadForm } from '@/components/lead-form'
import { Button } from '@/components/ui/button'
import { approvedHttpsUrl, business } from '@/config/business'
import { leadReady } from '@/lib/lead-config'

export const metadata = {title:'Contact'}
export const dynamic = 'force-dynamic'

export default function ContactPage() {
  const booking = approvedHttpsUrl(process.env.APPROVED_BOOKING_URL)
  return <><PageHero title="Contact Meet Patel" description="Discuss a mortgage question or ask about your next step in Ontario."/><section className="section"><div className="container split">
    <div className="contact-info"><h2>Get in touch</h2><span><Phone size={17} className="inline"/> <a href={`tel:${business.telephone}`}>{business.phone}</a></span><span><Mail size={17} className="inline"/> <a href={`mailto:${business.email}`}>{business.email}</a></span><span><MapPin size={17} className="inline"/> {business.address}</span><p>{business.brokerage} · Ontario</p><div className="actions">{booking ? <Button asChild><a href={booking}>Book an appointment <ArrowUpRight size={17}/></a></Button> : <Button asChild><Link href="/contact/callback">Request a callback</Link></Button>}</div></div>
    <LeadForm enabled={leadReady()} mode="Consultation" siteKey={process.env.TURNSTILE_SITE_KEY}/>
  </div></section></>
}
