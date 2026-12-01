'use client'
import { useState } from 'react'
import { cad, prepaymentComparison } from '@/lib/finance'

const fields = [
 {key:'balance',label:'Mortgage balance ($)',initial:'400000',min:1,max:100000000,step:.01},
 {key:'rate',label:'Annual rate (%)',initial:'4.50',min:0,max:30,step:.01},
 {key:'years',label:'Remaining amortization (years)',initial:'25',min:1,max:40,step:1},
 {key:'monthly',label:'Extra payment each month ($)',initial:'150',min:0,max:100000000,step:.01},
 {key:'annual',label:'Lump sum at each year-end ($)',initial:'1000',min:0,max:100000000,step:.01},
] as const

export function PrepaymentAnalyzer() {
 const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(fields.map(field=>[field.key,field.initial])))
 let result:ReturnType<typeof prepaymentComparison>|undefined
 let error=''
 try {
  for (const field of fields) {
   const value=Number(values[field.key])
   if (!values[field.key]||!Number.isFinite(value)||value<field.min||value>field.max||Math.abs(value/field.step-Math.round(value/field.step))>.00001) throw new Error(`Enter a valid amount for ${field.label.toLowerCase()}.`)
  }
  result=prepaymentComparison(+values.balance,+values.rate,+values.years,+values.monthly,+values.annual)
 } catch (failure) {error=failure instanceof Error?failure.message:'Review the assumptions.'}
 return <div className="calc-layout"><div className="panel"><h2>Your assumptions</h2><div className="form-grid">
  {fields.map(field=><label className="field" key={field.key}>{field.label}<input type="number" value={values[field.key]} min={field.min} max={field.max} step={field.step} onChange={event=>setValues({...values,[field.key]:event.target.value})}/></label>)}
 </div></div><section className="panel"><h2>Payoff comparison</h2>
  {result?<><span className="text-link" role="status">{cad.format(result.interestSaved)} less estimated interest · {result.monthsSaved} months sooner</span>
  <div className="table-scroll" tabIndex={0} aria-label="Compare mortgage prepayment scenarios"><table><thead><tr><th scope="col">Estimate</th><th scope="col">Regular</th><th scope="col">With extras</th></tr></thead><tbody><tr><th scope="row">Interest</th><td>{cad.format(result.regular.totalInterest)}</td><td>{cad.format(result.accelerated.totalInterest)}</td></tr><tr><th scope="row">Months to payoff</th><td>{result.regular.schedule.length}</td><td>{result.accelerated.schedule.length}</td></tr></tbody></table></div></>:<p className="notice" role="status">{error}</p>}
  <p className="notice">Illustrative lifetime scenario with a constant rate, semi-annual compounding and monthly scheduled payments. Extra amounts reduce principal after each scheduled payment. Confirm annual limits, reset dates and charges with your lender before paying extra.</p>
 </section></div>
}
