import { PageHero, Consultation } from '@/components/blocks'
import { RenewalReminder } from '@/components/digital-tools'
import { ReminderSignup } from '@/components/reminder-signup'
import { remindersReady } from '@/lib/lead-config'
export const dynamic='force-dynamic'
export const metadata={title:'Renewal reminder'}
export default function ReminderPage() {
 const siteKey=remindersReady()?process.env.TURNSTILE_SITE_KEY:undefined
 return <><PageHero title="Renewal reminder" description="Set a reminder to review your mortgage before maturity." parent={{title:'Tools',href:'/tools'}}/><section className="section"><div className="container"><RenewalReminder emailEnabled={Boolean(siteKey)}/>{siteKey&&<ReminderSignup siteKey={siteKey}/>}</div></section><Consultation/></>
}
