import { ArrowUpRight } from 'lucide-react'
import { PageHero } from '@/components/blocks'
import { LeadForm } from '@/components/lead-form'
import { Button } from '@/components/ui/button'
import { approvedHttpsUrl } from '@/config/business'
import { leadReady } from '@/lib/lead-config'
export const dynamic = 'force-dynamic'
export const metadata = {title:'Apply now'}
export default function ApplyPage() {
  const portal = approvedHttpsUrl(process.env.APPROVED_APPLICATION_URL)
  return <><PageHero title="Start your mortgage application" description="Tell us what you’re planning so we can discuss the next step."/><section className="section"><div className="container prose">{portal ? <Button asChild><a href={portal}>Open secure application <ArrowUpRight size={17}/></a></Button> : <LeadForm enabled={leadReady()} mode="Preliminary inquiry" siteKey={process.env.TURNSTILE_SITE_KEY}/>}</div></section></>
}
