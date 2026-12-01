import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Card, Consultation, Faq, PageHero } from '@/components/blocks'
import { serviceDetails } from '@/config/service-details'
import { services } from '@/config/content'
import { calculators } from '@/config/calculators'

export function generateStaticParams() {return services.map(([slug])=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const service=services.find(([id])=>id===slug)
 return {title:service?.[1],description:service?.[2],alternates:{canonical:`/mortgages/${slug}`}}
}
export default async function MortgageTopicPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const service=services.find(([id])=>id===slug)
 if (!service) notFound()
 const [id,title,description,preparation,limitation,tool]=service
 const details=serviceDetails[id]
 const related=services.filter(item=>item!==service && item[5]===tool).slice(0,3)
 const calc=calculators.find(calculator=>calculator.id===tool)!
 return <><PageHero title={title} description={description} parent={{title:'Mortgages',href:'/mortgages'}}/><section className="section"><div className="container prose">
 <h2>How it can help</h2><p>{details.benefit}</p><h2>Eligibility considerations</h2><p>{details.eligibility}</p><h2>What to prepare</h2><p>{preparation}</p><h2>What to watch for</h2><p>{limitation}</p>
 <h2>How to compare your options</h2><ol>{details.steps.map(step=><li key={step}>{step}</li>)}</ol><p>Try the <Link href={`/tools/${calc.id}`}>{calc.title.toLowerCase()} calculator</Link>.</p>
 <h2>Frequently asked questions</h2><div className="gap-top"><Faq items={details.faqs}/></div>
 </div></section><section className="section tint"><div className="container"><div className="section-head"><h2>Related mortgage topics</h2></div><div className="grid">{related.map(([id,heading,body])=><Card key={id} title={heading} description={body} href={`/mortgages/${id}`}/>)}</div></div></section><Consultation/></>
}
