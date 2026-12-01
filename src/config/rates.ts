export const purposes = ['Purchase','Renewal','Refinance'] as const
export type Rate = {id:string, value:number, term:number, type:'Fixed'|'Variable', purpose:typeof purposes[number], classification:'Insured'|'Uninsured', province:string, promotional:boolean, updatedAt:string, status:'illustrative'|'approved'}
export const exampleRates: Rate[] = [
 {id:'1',value:4.29,term:3,type:'Fixed',purpose:'Purchase',classification:'Insured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
 {id:'2',value:4.19,term:5,type:'Fixed',purpose:'Renewal',classification:'Insured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
 {id:'3',value:4.45,term:5,type:'Variable',purpose:'Purchase',classification:'Uninsured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
 {id:'4',value:4.89,term:5,type:'Fixed',purpose:'Refinance',classification:'Uninsured',province:'Ontario',promotional:false,updatedAt:'2026-12-01',status:'illustrative'},
]
export const exampleTrend = [{year:'2021',fixed:2.4,variable:1.8},{year:'2022',fixed:4.6,variable:3.9},{year:'2023',fixed:5.3,variable:5.6},{year:'2024',fixed:4.8,variable:5.2},{year:'2025',fixed:4.35,variable:4.7},{year:'2026',fixed:4.2,variable:4.5}]
