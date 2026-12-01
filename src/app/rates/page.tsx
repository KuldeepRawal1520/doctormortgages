import Link from 'next/link'
import { Consultation, PageHero } from '@/components/blocks'
import { RateBoard } from '@/components/rate-board'
import { Button } from '@/components/ui/button'
import { publishedRates } from '@/config/rates'

export const metadata = {title:'Ontario mortgage rates'}
export default function RatesPage() {
 return <><PageHero title="Mortgage rates" description="See how fixed and variable rates are organized and compare the effect of different rates on your payments."/><section className="section"><div className="container"><RateBoard rates={publishedRates}/><div className="actions"><Button asChild><Link href="/tools/compare-mortgage-rates">Compare your own rates</Link></Button></div></div></section><Consultation/></>
}
