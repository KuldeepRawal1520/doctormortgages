import Link from 'next/link'
import { PageHero, Consultation } from '@/components/blocks'
import { SocialLinks } from '@/components/social-links'
import { business } from '@/config/business'
export const metadata = {title:'About Meet Patel'}
export default function AboutPage() {
  return <><PageHero title="Meet Patel" description={`${business.role} with ${business.brokerage}, serving Ontario.`}/><section className="section"><div className="container split"><div className="prose"><h2>Doctor Mortgages</h2><p>Meet Patel is the person behind Doctor Mortgages. The site brings together mortgage guides and calculators so you can prepare for a conversation about your financing.</p><p>Agent licence #{business.agentLicence}. Brokerage licence #{business.brokerageLicence}.</p><p>Professional biography pending approval.</p><p>Prepare for a consultation with the <Link href="/education/mortgage-documents">mortgage document guide</Link> and <Link href="/education/mortgage-fees">questions about fees and disclosures</Link>.</p><div className="gap-top"><SocialLinks/></div></div><div className="advisor-visual"><span className="advisor-mark" aria-hidden="true">MP</span><p>Professional portrait pending</p></div></div></section><Consultation/></>
}
