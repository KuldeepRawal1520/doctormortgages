import { Card, Consultation, PageHero } from '@/components/blocks'
import Link from 'next/link'
import { mortgageJourneys } from '@/config/journeys'
import { services } from '@/config/content'
export const metadata = {title:'Mortgage options'}
export default function MortgagesPage() {
 return <><PageHero title="Explore mortgage options" description="Learn how different mortgage arrangements work and what to ask before you decide."/><section className="section"><div className="container">{mortgageJourneys.map(journey=><section key={journey.title} className="gap-top"><div className="section-head"><div><h2>{journey.title}</h2><p>{journey.description}</p></div><Link className="text-link" href={journey.href}>{journey.link}</Link></div><div className="grid">{services.filter(([id])=>journey.services.includes(id)).map(([id,title,description])=><Card key={id} title={title} description={description} href={`/mortgages/${id}`}/>)}</div></section>)}</div></section><Consultation/></>
}
