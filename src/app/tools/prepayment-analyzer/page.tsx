import Link from 'next/link'
import { Consultation, PageHero } from '@/components/blocks'
import { PrepaymentAnalyzer } from '@/components/prepayment-analyzer'

export const metadata={title:'Mortgage prepayment analyzer'}
export default function PrepaymentPage() {
 return <><PageHero title="Mortgage prepayment analyzer" description="Compare your scheduled mortgage with one that includes extra principal payments." parent={{title:'Tools',href:'/tools'}}/><section className="section"><div className="container"><PrepaymentAnalyzer/><p className="gap-top"><Link className="text-link" href="/mortgages/prepayment-penalties-and-privileges">Read about prepayment privileges and penalties</Link></p></div></section><Consultation/></>
}
