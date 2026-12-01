'use client'

import { useState } from 'react'
import { business } from '@/config/business'
import { cad, mortgage, purchaseLoan, frequencies, type Frequency, type Compounding } from '@/lib/finance'
import { createFinancingPdf } from '@/lib/financing-sheet'
import { Button } from './ui/button'

const fields = [
 {key:'price',label:'Purchase price ($)',initial:'650000',min:1,max:100000000,step:.01},
 {key:'down',label:'Down payment ($)',initial:'130000',min:0,max:100000000,step:.01},
 {key:'rate',label:'Annual interest rate (%)',initial:'4.50',min:0,max:30,step:.01},
 {key:'term',label:'Term (years)',initial:'5',min:1,max:10,step:1},
 {key:'years',label:'Amortization (years)',initial:'25',min:1,max:40,step:1},
] as const

export function FinancingSheet() {
 const [values,setValues] = useState<Record<string,string>>(() => Object.fromEntries(fields.map(field=>[field.key,field.initial])))
 const [frequency,setFrequency] = useState<Frequency>('Monthly')
 const [compounding,setCompounding] = useState<Compounding>(2)
 const [eligible,setEligible] = useState(false)
 const [exportError,setExportError] = useState('')
 const [exporting,setExporting] = useState(false)
 let rows: [string,string][] = []
 let error = ''
 try {
  for (const field of fields) {
   const value = Number(values[field.key])
   if (!values[field.key] || !Number.isFinite(value) || value < field.min || value > field.max || Math.abs(value / field.step - Math.round(value / field.step)) > .00001) throw new Error(`Enter a valid ${field.label.toLowerCase()}.`)
  }
  const {price,down,rate,term,years} = Object.fromEntries(Object.entries(values).map(([key,value])=>[key,Number(value)]))
  const loan = purchaseLoan(price,down,years,eligible)
  const estimate = mortgage(loan.loan,rate,years,term,frequency,compounding)
  rows = [
   ['Purchase price',cad.format(price)],['Down payment',cad.format(down)],['Annual interest rate',`${rate.toFixed(2)}%`],
   ['Term and amortization',`${term} years / ${years} years`],['Compounding',compounding===2?'Semi-annual':'Monthly'],
   ['Payment frequency',frequency],['Financed mortgage',cad.format(loan.loan)],['Default insurance premium',cad.format(loan.premium)],
   ['Separate Ontario tax on premium',cad.format(loan.ontarioPremiumTax)],['Estimated regular payment',cad.format(estimate.payment)],
   ['Interest over term',cad.format(estimate.totalInterest)],['Balance at term end',cad.format(estimate.balance)],
  ]
 } catch (exception) {error = exception instanceof Error ? exception.message : 'Review the financing inputs.'}

 async function download() {
  setExporting(true)
  setExportError('')
  try {
   const data = await createFinancingPdf(rows)
   const url = URL.createObjectURL(new Blob([new Uint8Array(data)],{type:'application/pdf'}))
   const link = document.createElement('a')
   link.href = url
   link.download = 'doctor-mortgages-financing-estimate.pdf'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(url),1000)
  } catch {setExportError('The PDF could not be generated. Try again or use the print option.')}
  finally {setExporting(false)}
 }

 return <div className="calc-layout">
  <div className="panel no-print"><h2>Property and financing assumptions</h2><div className="form-grid">
   {fields.map(field=><label className="field" key={field.key}>{field.label}<input type="number" min={field.min} max={field.max} step={field.step} value={values[field.key]} onChange={event=>setValues({...values,[field.key]:event.target.value})}/></label>)}
   <label className="field">Payment frequency<select value={frequency} onChange={event=>setFrequency(event.target.value as Frequency)}>{Object.keys(frequencies).map(period=><option key={period}>{period}</option>)}</select></label>
   <label className="field">Interest compounding<select value={compounding} onChange={event=>setCompounding(Number(event.target.value) as Compounding)}><option value={2}>Semi-annual</option><option value={12}>Monthly</option></select></label>
   {Number(values.years)>25 && <label className="check"><input type="checkbox" checked={eligible} onChange={event=>setEligible(event.target.checked)}/> Eligible first-time buyer or buying a newly built home</label>}
  </div></div>
  <section className="panel"><h2>Financing estimate</h2><p>{business.name} · {business.owner} · {business.brokerage}</p>
   {error ? <p className="notice" role="status">{error}</p> : <dl className="results" aria-live="polite">{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
   <p className="notice">Illustrative planning estimate. Ask your lender and lawyer to confirm terms, eligibility and closing costs.</p>
   {!error && <div className="actions"><Button onClick={download} disabled={exporting}>{exporting?'Preparing PDF…':'Download PDF'}</Button><Button variant="outline" onClick={()=>window.print()}>Print financing sheet</Button></div>}
   {exportError&&<p role="status">{exportError}</p>}
  </section>
 </div>
}
