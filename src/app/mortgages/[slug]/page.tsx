import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Card, Consultation, Faq, PageHero } from '@/components/blocks'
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
 const [,title,description,eligibility,limitation,tool]=service
 const related=services.filter(item=>item!==service && item[5]===tool).slice(0,3)
 const calc=calculators[tool]
 return <><PageHero title={title} description={description} parent={{title:'Mortgages',href:'/mortgages'}}/><section className="section"><div className="container prose">
 <h2>What to prepare</h2><p>{eligibility}</p><h2>What to watch for</h2><p>{limitation}</p>
 <h2>How to compare your options</h2><ol><li>Write down your target timing, available cash and the ongoing payment you can comfortably make.</li><li>Use the <Link href={`/tools/${calc.id}`}>{calc.title.toLowerCase()} calculator</Link> to estimate costs.</li><li>Ask for a written quote that includes eligibility conditions, upfront charges and the cost of exiting early.</li></ol>
 <h2>Frequently asked questions</h2><div className="gap-top"><Faq items={[{q:'What should I review before speaking with a lender?',a:eligibility},{q:'Can conditions vary by lender or contract?',a:limitation}]}/></div>
 </div></section><section className="section tint"><div className="container"><div className="section-head"><h2>Related mortgage topics</h2></div><div className="grid">{related.map(([id,heading,body])=><Card key={id} title={heading} description={body} href={`/mortgages/${id}`}/>)}</div></div></section><Consultation/></>
}
