import { Card, Consultation, PageHero } from '@/components/blocks'
import { services } from '@/config/content'
export const metadata = {title:'Mortgage options'}
export default function MortgagesPage() {
 return <><PageHero title="Explore mortgage options" description="Learn how different mortgage arrangements work and what to ask before you decide."/><section className="section"><div className="container"><div className="grid">{services.map(([id,title,description])=><Card key={id} title={title} description={description} href={`/mortgages/${id}`}/>)}</div></div></section><Consultation/></>
}
