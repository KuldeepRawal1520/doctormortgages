import { Card, PageHero } from '@/components/blocks'
import { calculators, digitalTools } from '@/config/calculators'

export const metadata = {title:'Mortgage calculators and tools'}
export default function ToolsPage() {
 return <><PageHero title="Mortgage calculators" description="Explore mortgage payments, qualification estimates and Ontario closing costs."/><section className="section"><div className="container"><div className="grid">{calculators.map(({id,title,description,icon})=><Card key={id} href={`/tools/${id}`} title={title} description={description} icon={icon}/>)}</div><div className="section-head gap-top"><h2>Planning tools</h2></div><div className="grid">{digitalTools.map(({id,title,description,icon})=><Card key={id} href={`/tools/${id}`} title={title} description={description} icon={icon}/>)}</div></div></section></>
}
