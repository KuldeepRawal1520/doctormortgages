import Link from 'next/link'
import { PageHero } from '@/components/blocks'

export const metadata = {title:'Ontario taxes and home buyer benefits'}
export default function ProvincialTaxesPage() {
  return <><PageHero title="Ontario taxes and home buyer benefits" description="Check which taxes enter your closing budget and which government programs may apply." parent={{title:'Tools',href:'/tools'}}/><section className="section"><div className="container prose">
    <p>Sources reviewed December 1, 2026. Each program has its own eligibility rules.</p>
    <h2>Ontario land transfer tax</h2><p>Ontario generally applies marginal tax rates to the value of the consideration. Eligible first-time home buyers may qualify for a refund of up to $4,000. <a href="https://www.ontario.ca/document/land-transfer-tax/land-transfer-tax-refunds-first-time-homebuyers">Ontario first-time buyer refund rules</a></p>
    <h2>Toronto municipal land transfer tax</h2><p>Toronto charges its own land transfer tax in addition to the Ontario tax. Eligible first-time purchasers may receive a city rebate of up to $4,475. <a href="https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/municipal-land-transfer-tax-mltt-rebate-opportunities/">Toronto rebate rules</a></p>
    <h2>Federal first-home programs</h2><p>A First Home Savings Account can help eligible buyers save for a qualifying first home. The Home Buyers’ Plan allows eligible RRSP withdrawals of up to $60,000, with repayment requirements. <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html">CRA guide to the FHSA</a> · <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan.html">CRA Home Buyers’ Plan</a></p>
    <h2>Estimate your costs</h2><p>Use the <Link href="/tools/land-transfer-tax-calculator">Ontario and Toronto land transfer tax calculator</Link> to check standard residential transfer taxes or the <Link href="/tools/closing-costs-calculator">closing costs calculator</Link> for a wider estimate.</p>
  </div></section></>
}
