export const purposes = ['Purchase','Renewal','Refinance'] as const
export type Rate = {id:string, value:number, term:number, type:'Fixed'|'Variable', purpose:typeof purposes[number], classification:'Insured'|'Uninsured', province:string, promotional:boolean, updatedAt:string, status:'illustrative'|'approved', eligibility?:string}
export const exampleRates: Rate[] = [
 {id:'1',value:4.29,term:3,type:'Fixed',purpose:'Purchase',classification:'Insured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
 {id:'2',value:4.19,term:5,type:'Fixed',purpose:'Renewal',classification:'Insured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
 {id:'3',value:4.45,term:5,type:'Variable',purpose:'Purchase',classification:'Uninsured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
 {id:'4',value:4.89,term:5,type:'Fixed',purpose:'Refinance',classification:'Uninsured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
]
const rateFacets = [{key:'type',label:'Rate type'},{key:'term',label:'Term'},{key:'purpose',label:'Purpose'},{key:'province',label:'Province'},{key:'classification',label:'Insurance'}] as const
export function rateFilterDefinitions(rates: readonly Rate[]) {
 return rateFacets.map(({key,label})=>({key,label,options:[...new Set(rates.map(rate=>String(rate[key])))].sort((a,b)=>key==='term'?Number(a)-Number(b):a.localeCompare(b))}))
}
// Add only brokerage-approved offers with a verified effective date and eligibility details.
export const approvedRates: readonly Rate[] = []
export const publishedRates = approvedRates.length ? approvedRates : exampleRates
