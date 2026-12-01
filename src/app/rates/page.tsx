import Link from 'next/link'
import { Consultation, PageHero } from '@/components/blocks'
import { RateBoard } from '@/components/rate-board'
import { Button } from '@/components/ui/button'
import { publishedRates } from '@/config/rates'

export const metadata = {title:'Ontario mortgage rates'}
export default function RatesPage() {
 return <><PageHero title="Mortgage rates" description="See how fixed and variable rates are organized and compare the effect of different rates on your payments."/><section className="section"><div className="container"><div className="prose gap-top"><h2>How to compare Ontario rate quotes</h2><p>Start with the same loan amount, amortization, term and purpose. A rate assigned to an insured purchase may differ from an uninsured renewal or refinance. Ask how long a quote is valid, which fees apply and what happens if you move or pay out early.</p><p>Compare your payment and term-end balance with the <Link href="/tools/compare-mortgage-rates">rate comparison calculator</Link>. Check the <Link href="/tools/provincial-taxes-and-benefits">Ontario closing and benefit guide</Link> for separate costs.</p></div><div className="gap-top"><RateBoard rates={publishedRates}/></div><div className="actions"><Button asChild><Link href="/tools/compare-mortgage-rates">Compare your own rates</Link></Button></div></div></section><Consultation/></>
}
