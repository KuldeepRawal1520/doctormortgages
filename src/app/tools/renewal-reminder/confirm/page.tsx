import { PageHero } from '@/components/blocks'
import { ReminderConfirmation } from '@/components/reminder-signup'
import { remindersReady } from '@/lib/lead-config'
export const dynamic='force-dynamic'
export const metadata={title:'Confirm your renewal reminder',robots:{index:false,follow:false},referrer:'no-referrer'}
export default function ConfirmationPage() {
 return <><PageHero title="Confirm your renewal reminder" description="Confirm a one-time email reminder for your mortgage renewal."/><section className="section"><div className="container prose">{remindersReady()?<ReminderConfirmation/>:<p>Email reminders are currently unavailable.</p>}</div></section></>
}
