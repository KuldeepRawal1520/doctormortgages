import { PageHero } from '@/components/blocks'
import { SiteSearch } from '@/components/site-search'
import { searchIndex } from '@/lib/site'
export const metadata = {title:'Search',robots:{index:false,follow:true}}
export default function SearchPage() {
 return <><PageHero title="Search" description="Find mortgage guides, services and calculators."/><section className="section"><div className="container prose"><SiteSearch entries={searchIndex}/></div></section></>
}
