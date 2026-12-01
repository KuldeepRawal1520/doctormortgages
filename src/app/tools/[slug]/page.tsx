import Link from 'next/link'
import { toolLearning } from '@/config/journeys'
import { notFound } from 'next/navigation'
import { PageHero, Consultation } from '@/components/blocks'
import { Calculator } from '@/components/calculator'
import { MortgageChecklist, Glossary } from '@/components/digital-tools'
import { calculators, digitalTools } from '@/config/calculators'
const tools = [...calculators,...digitalTools]
export function generateStaticParams() {return tools.filter(tool=>!['provincial-taxes-and-benefits','realtor-financing-sheet','renewal-reminder','prepayment-analyzer'].includes(tool.id)).map(tool=>({slug:tool.id}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const current=tools.find(tool=>tool.id===slug)
 return {title:current?.title, description:current?.description, alternates:{canonical:`/tools/${slug}`}}
}
export default async function ToolPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const current=tools.find(tool=>tool.id===slug)
 if(!current) notFound()
 const calculator=calculators.find(tool=>tool.id===slug)
 return <><PageHero title={current.title} description={current.description} parent={{title:'Tools',href:'/tools'}}/><section className="section"><div className="container">{calculator ? <Calculator id={calculator.id}/> : slug==='mortgage-checklist' ? <MortgageChecklist/> : <Glossary/>}{toolLearning[slug]&&<div className="actions">{toolLearning[slug].map(([href,label])=><Link className="text-link" key={href} href={href}>{label}</Link>)}</div>}</div></section><Consultation/></>
}
