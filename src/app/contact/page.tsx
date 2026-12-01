import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import { PageHero } from '@/components/blocks'
import { LeadForm } from '@/components/lead-form'
import { Button } from '@/components/ui/button'
import { BookingButton } from '@/components/booking-button'
import { SocialLinks } from '@/components/social-links'
import { business } from '@/config/business'
import { leadReady } from '@/lib/lead-config'

export const metadata = {title:'Contact'}
export const dynamic = 'force-dynamic'

export default function ContactPage() {
  return <><PageHero title="Contact Meet Patel" description="Discuss a mortgage question or ask about your next step in Ontario."/><section className="section"><div className="container split">
    <div className="contact-info"><h2>Get in touch</h2><span><Phone size={17} className="inline"/> <a href={`tel:${business.telephone}`}>{business.phone}</a></span><span><Mail size={17} className="inline"/> <a href={`mailto:${business.email}`}>{business.email}</a></span><span><MapPin size={17} className="inline"/> {business.address}</span><p>{business.brokerage} · Ontario</p><Link className="text-link" href="/tools/provincial-taxes-and-benefits">Ontario and Toronto purchase resources</Link><SocialLinks/><div className="actions"><BookingButton variant="lime"/><Button asChild variant="outline"><Link href="/contact/callback">Request a callback</Link></Button></div></div>
    <LeadForm enabled={leadReady()} mode="Consultation" siteKey={process.env.TURNSTILE_SITE_KEY}/>
  </div></section></>
}
