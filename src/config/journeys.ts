import { services } from './content'

type ServiceId = typeof services[number][0]
export const mortgageJourneys = [
 {title:'Buying a home',description:'Plan a budget, prepare documents and understand the purchase timeline.',href:'/education/first-time-buying',link:'Follow the first-time buyer roadmap',services:['first-time-home-buyers','pre-qualification','buying-your-first-home','buying-your-next-home','newcomer-mortgages','purchase-plus-improvements']},
 {title:'Renewing or using equity',description:'Compare your decision at maturity or consider how borrowing against equity changes your costs.',href:'/mortgages/mortgage-renewal',link:'Compare renewal paths',services:['mortgage-renewal','mortgage-switching','mortgage-refinancing','home-equity-line-of-credit','reverse-mortgages','prepayment-penalties-and-privileges']},
 {title:'Planning a more complex purchase',description:'Test the assumptions behind a rental, second property or non-standard income scenario.',href:'/education/mortgage-fees',link:'Compare mortgage costs and disclosures',services:['self-employed-mortgages','investment-properties','vacation-and-secondary-homes','alternative-mortgage-solutions','cashback-mortgages']},
] satisfies {title:string,description:string,href:string,link:string,services:ServiceId[]}[]

export const toolLearning: Record<string, readonly [string,string][]> = {
 'mortgage-payment-calculator':[['/education/term-and-amortization','Understand term and amortization'],['/tools/prepayment-analyzer','Compare extra payments']],
 'mortgage-renewal-calculator':[['/mortgages/mortgage-renewal','Compare renewal paths'],['/tools/renewal-reminder','Download a renewal reminder']],
 'compare-mortgage-rates':[['/education/fixed-vs-variable','Compare fixed and variable terms'],['/education/mortgage-fees','Find the costs beyond a rate quote']],
 'mortgage-affordability-calculator':[['/education/stress-test','Understand qualifying rates'],['/education/mortgage-documents','Prepare for a lender review']],
 'closing-costs-calculator':[['/education/closing-costs','Plan when costs come due'],['/tools/provincial-taxes-and-benefits','Review Ontario taxes and benefits']],
 'land-transfer-tax-calculator':[['/tools/provincial-taxes-and-benefits','Check Ontario and Toronto scope and exemptions']],
 'mortgage-checklist':[['/education/mortgage-documents','What to collect and how to share it securely']],
}
