import { Banknote, Calculator, ChartNoAxesCombined, House, Landmark, Receipt, RefreshCw } from 'lucide-react'

export const calculators = [
  { id:'mortgage-payment-calculator', title:'Mortgage payment', description:'See how price, down payment and interest shape your payments.', icon:Calculator },
  { id:'mortgage-renewal-calculator', title:'Mortgage renewal', description:'Estimate how a new rate could change your payment at renewal.', icon:RefreshCw },
  { id:'compare-mortgage-rates', title:'Compare and save', description:'Compare two rates over the same term and amortization.', icon:ChartNoAxesCombined },
  { id:'mortgage-affordability-calculator', title:'Mortgage affordability', description:'Explore a purchase budget based on income and expenses.', icon:House },
  { id:'closing-costs-calculator', title:'Closing costs', description:'Budget for taxes, legal fees and other costs due at closing.', icon:Receipt },
  { id:'land-transfer-tax-calculator', title:'Land transfer tax', description:'Estimate Ontario tax and Toronto municipal tax, plus applicable refunds.', icon:Landmark },
] as const

export type CalculatorId = typeof calculators[number]['id']

export const digitalTools = [
  {id:'prepayment-analyzer',title:'Mortgage prepayment analyzer',description:'See how extra monthly or annual payments could change interest and payoff time.',icon:Calculator},
  {id:'realtor-financing-sheet',title:'Realtor financing sheet',description:'Create a printable financing estimate for a property.',icon:Receipt},
  {id:'mortgage-checklist',title:'Mortgage checklist',description:'Track the documents you may need for a mortgage.',icon:Receipt},
  {id:'renewal-reminder',title:'Renewal reminder',description:'Download a reminder for your calendar.',icon:Banknote},
  {id:'mortgage-glossary',title:'Mortgage glossary',description:'Look up Canadian mortgage terms in plain language.',icon:Landmark},
  {id:'provincial-taxes-and-benefits',title:'Ontario taxes and home buyer benefits',description:'Review Ontario and Toronto taxes and first-home programs.',icon:Landmark},
] as const
