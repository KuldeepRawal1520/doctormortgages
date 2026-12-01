import Link from 'next/link'
import { BookingButton } from '@/components/booking-button'
import { ArrowUpRight } from 'lucide-react'
import { Faq, PageHero } from '@/components/blocks'
import { LeadForm } from '@/components/lead-form'
import { Button } from '@/components/ui/button'
import { approvedHttpsUrl } from '@/config/business'
import { leadReady } from '@/lib/lead-config'
export const dynamic = 'force-dynamic'
export const metadata = {title:'Apply now'}
export default function ApplyPage() {
  const portal = approvedHttpsUrl(process.env.APPROVED_APPLICATION_URL)
  return <><PageHero title="Start your mortgage application" description="Tell us what you’re planning so we can discuss the next step."/><section className="section"><div className="container prose">{portal ? <Button asChild><a href={portal}>Open secure application <ArrowUpRight size={17}/></a></Button> : <LeadForm enabled={leadReady()} mode="Preliminary inquiry" siteKey={process.env.TURNSTILE_SITE_KEY}/>}<h2>Prepare before you apply</h2><p>Have your purchase or renewal goal, income sources and available funds ready. Keep sensitive documents private until you receive an approved secure upload link.</p><p><Link href="/education/mortgage-documents">See the mortgage documents guide</Link> or <Link href="/tools/mortgage-checklist">mark your checklist</Link> on this device.</p><div className="actions"><BookingButton variant="lime"/></div><h2>Application questions</h2><Faq items={[{q:'Can I book before I have a property in mind?',a:'Yes. Bring a price range, rough down payment and the timeline you are considering.'},{q:'Should I email my bank statements or identification?',a:'Wait for an approved secure document-sharing channel. The consultation is a place to discuss what you may need to provide.'},{q:'Does booking mean I am applying for credit?',a:'Booking reserves a conversation. The lender determines what is needed for a formal application and credit review.'}]}/></div></section></>
}
