import { notFound } from 'next/navigation'
import { PageHero, Consultation } from '@/components/blocks'
import { Calculator } from '@/components/calculator'
import { MortgageChecklist, RenewalReminder, Glossary } from '@/components/digital-tools'
import { calculators, digitalTools } from '@/config/calculators'
const tools = [...calculators,...digitalTools]
export function generateStaticParams() {return tools.filter(tool=>tool.id!=='provincial-taxes-and-benefits').map(tool=>({slug:tool.id}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const current=tools.find(tool=>tool.id===slug)
 return {title:current?.title, description:current?.description, alternates:{canonical:`/tools/${slug}`}}
}
export default async function ToolPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const current=tools.find(tool=>tool.id===slug)
 if(!current) notFound()
 const index=calculators.findIndex(tool=>tool.id===slug)
 return <><PageHero title={current.title} description={current.description} parent={{title:'Tools',href:'/tools'}}/><section className="section"><div className="container">{index>=0 ? <Calculator index={index}/> : slug==='mortgage-checklist' ? <MortgageChecklist/> : slug==='renewal-reminder' ? <RenewalReminder/> : <Glossary/>}</div></section><Consultation/></>
}
