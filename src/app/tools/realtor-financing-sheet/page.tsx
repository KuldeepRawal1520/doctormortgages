import Link from 'next/link'
import { PageHero } from '@/components/blocks'
import { FinancingSheet } from '@/components/financing-sheet'
export const metadata = { title:'Realtor financing sheet' }
export default function FinancingSheetPage() {
 return <><PageHero title="Realtor financing sheet" description="Create a branded Ontario property financing estimate to print or download." parent={{title:'Tools',href:'/tools'}}/><section className="section"><div className="container"><FinancingSheet/><p className="gap-top"><Link className="text-link" href="/education/closing-costs">Plan additional purchase and closing costs</Link></p></div></section></>
}
