import { approvedTestimonials, Testimonials } from '@/components/testimonials'
import { PageHero } from '@/components/blocks'
export const metadata = {title:'Client testimonials'}
export default function TestimonialsPage() {
  return <><PageHero title="Client testimonials" description="Experiences shared by clients who have approved publication."/><section className="section"><div className="container"><Testimonials reviews={approvedTestimonials}/></div></section></>
}
