import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Card, Consultation, Faq, PageHero } from '@/components/blocks'
import { serviceScenarios } from '@/config/service-scenarios'
import { serviceDetails } from '@/config/service-details'
import { services } from '@/config/content'
import { calculators } from '@/config/calculators'

export function generateStaticParams() {return services.map(([slug])=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const service=services.find(([id])=>id===slug)
 return {title:service?.[1],description:service?.[2],alternates:{canonical:`/mortgages/${slug}`}}
}
export default async function MortgageTopicPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const service=services.find(([id])=>id===slug)
 if (!service) notFound()
 const [id,title,description,preparation,limitation,tool]=service
 const details=serviceDetails[id]
 const scenario=serviceScenarios[id]
 const related=services.filter(item=>item!==service && item[5]===tool).slice(0,3)
 const calc=calculators.find(calculator=>calculator.id===tool)!
 return <><PageHero title={title} description={description} parent={{title:'Mortgages',href:'/mortgages'}}/><section className="section"><div className="container prose">
 <h2>How it can help</h2><p>{details.benefit}</p><h2>Eligibility considerations</h2><p>{details.eligibility}</p><h2>What to prepare</h2><p>{preparation}</p><h2>What to watch for</h2><p>{limitation}</p>
 <h2>How to compare your options</h2><ol>{details.steps.map(step=><li key={step}>{step}</li>)}</ol><p>Try the <Link href={`/tools/${calc.id}`}>{calc.title.toLowerCase()} calculator</Link>.</p>
 <h2>{scenario.title}</h2><p>{scenario.body}</p><p><Link href={scenario.href}>{scenario.link}</Link></p>
 {id==='mortgage-renewal'&&<><h2>Compare three paths at maturity</h2><div className="table-scroll" tabIndex={0} aria-label="Renewal options"><table><thead><tr><th scope="col">Path</th><th scope="col">What changes</th><th scope="col">What to check</th></tr></thead><tbody><tr><th scope="row">Renew</th><td>Start a new term with your existing lender.</td><td>Compare payment, remaining balance, privileges and early renewal terms.</td></tr><tr><th scope="row"><Link href="/mortgages/mortgage-switching">Straight switch</Link></th><td>Transfer eligible existing borrowing to a different lender.</td><td>Confirm qualification, payout instructions, timing and transfer fees.</td></tr><tr><th scope="row"><Link href="/mortgages/mortgage-refinancing">Refinance</Link></th><td>Change the balance or repayment structure, often with new underwriting.</td><td>Compare total cost, new fees and the repayment horizon.</td></tr></tbody></table></div><p>A federally regulated lender must provide a renewal statement at least 21 days before the term ends. Use that minimum as a notice period and ask for quotes earlier. If offered an early renewal, ask when the new rate begins, whether the current term is replaced, and what you give up by committing now. Compare payments and fees across the same dates. <a href="https://www.canada.ca/en/financial-consumer-agency/services/mortgages/renew-mortgage.html">FCAC renewal guidance</a>.</p></>}
 {id==='mortgage-switching'&&<p>OSFI no longer prescribes a set minimum qualifying rate for eligible stand-alone uninsured straight switches between federally regulated institutions at renewal when the loan amount and remaining amortization do not increase. Lenders still underwrite the loan. <a href="https://www.osfi-bsif.gc.ca/en/news/backgrounder-minimum-qualifying-rate-mqr">OSFI guidance</a>.</p>}
 {id==='mortgage-refinancing'&&<><h2>Compare three ways to change your borrowing</h2><ul><li><strong>Amend the existing mortgage.</strong> Ask which terms the lender can change and whether there is a fee.</li><li><strong>Refinance.</strong> Replace the current mortgage and compare the payout, legal expenses and remaining balance with the new offer.</li><li><strong>Use a separate line of credit.</strong> Compare the cost of drawing funds as needed and the effort required to repay principal.</li></ul></>}
 {id==='home-equity-line-of-credit'&&<p>A refinance generally advances a lump sum with a repayment schedule. A HELOC draws only what you use and can carry a variable rate. Compare both at the same amount and repayment horizon. <a href="https://www.canada.ca/en/financial-consumer-agency/services/mortgages/home-equity-line-credit.html">FCAC guide to home equity lines of credit</a>.</p>}
 {id==='prepayment-penalties-and-privileges'&&<p>An open mortgage can generally be repaid without a prepayment charge. For a closed mortgage, check both the amount you can pay early and how the lender prices a full payout. <a href="https://www.canada.ca/en/financial-consumer-agency/services/mortgages/reduce-prepayment-penalties.html">FCAC guide to prepayment penalties</a>.</p>}
 <h2>Frequently asked questions</h2><div className="gap-top"><Faq items={details.faqs}/></div>
 </div></section><section className="section tint"><div className="container"><div className="section-head"><h2>Related mortgage topics</h2></div><div className="grid">{related.map(([id,heading,body])=><Card key={id} title={heading} description={body} href={`/mortgages/${id}`}/>)}</div></div></section><Consultation/></>
}
