import { BookingButton } from '@/components/booking-button'
import { PageHero } from '@/components/blocks'
import { LeadForm } from '@/components/lead-form'
import { leadReady } from '@/lib/lead-config'
export const metadata = {title:'Request a callback'}
export const dynamic = 'force-dynamic'
export default function CallbackPage() {
  return <><PageHero title="Request a callback" description="Share when you’re available for a conversation about your mortgage." parent={{href:'/contact',title:'Contact'}}/><section className="section"><div className="container prose"><LeadForm enabled={leadReady()} mode="Callback" siteKey={process.env.TURNSTILE_SITE_KEY}/><div className="actions"><BookingButton variant="lime"/></div></div></section></>
}
