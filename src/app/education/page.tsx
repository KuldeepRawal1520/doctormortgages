import { Card, PageHero } from '@/components/blocks'
import { articles } from '@/config/content'
export const metadata = {title:'Mortgage education centre'}
export default function EducationPage() {
 const topics=[...new Set(articles.map(article=>article[2]))]
 return <><PageHero title="Education centre" description="Understand Canadian mortgage terms, qualification and the costs that come with owning a home."/><div className="container section">{topics.map(topic=><section className="gap-top" key={topic}><div className="section-head"><h2>{topic}</h2></div><div className="grid">{articles.filter(article=>article[2]===topic).map(([id,title,,body])=><Card key={id} title={title} description={body} href={`/education/${id}`}/>)}</div></section>)}</div></>
}
