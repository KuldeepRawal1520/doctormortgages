import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Card, Consultation, PageHero } from '@/components/blocks'
import { guideDetails } from '@/config/guide-details'
import { articles } from '@/config/content'
import { calculators } from '@/config/calculators'
export function generateStaticParams() {return articles.map(([slug])=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const article=articles.find(([id])=>id===slug)
 return {title:article?.[1], description:article?.[3], alternates:{canonical:`/education/${slug}`}}
}
export default async function ArticlePage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const article=articles.find(([id])=>id===slug)
 if(!article) notFound()
 const [id,title,topic,description,action,calculatorId]=article
 const guide=guideDetails[id]
 const calc=calculators.find(calculator=>calculator.id===calculatorId)!
 const related=articles.filter(item=>item!==article && item[2]===topic).slice(0,3)
 return <><PageHero title={title} description={description} parent={{title:'Education centre',href:'/education'}}/><section className="section"><div className="container prose"><h2>{guide.heading}</h2><p>{guide.body}</p><h2>Apply this to your plans</h2><p>{guide.example}</p><p><Link href={guide.href}>{guide.link}</Link></p>{guide.source&&<p><a href={guide.source[1]}>{guide.source[0]}</a></p>}<h2>What you can do next</h2><p>{action}</p><p><Link href={`/tools/${calc.id}`}>Try the {calc.title.toLowerCase()} calculator</Link> or read more about <a href="https://www.canada.ca/en/financial-consumer-agency/services/mortgages.html">mortgages from the Financial Consumer Agency of Canada</a>.</p></div></section><section className="section tint"><div className="container"><div className="section-head"><h2>More on {topic.toLowerCase()}</h2></div><div className="grid">{related.map(([id,title,,body])=><Card key={id} title={title} description={body} href={`/education/${id}`}/>)}</div></div></section><Consultation/></>
}
