'use client'

import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { affordability, cad, frequencies, minimumDown, mortgage, purchaseLoan, transferTax, ontarioElectronicRegistration, torontoTransferAdministrationFee, type Compounding, type Frequency } from '@/lib/finance'
import type { CalculatorId } from '@/config/calculators'
import { Button } from './ui/button'

type FieldSpec = {key:string,label:string,min?:number,max?:number,step?:number}
const field = (key:string,label:string,min=0,max=100000000,step=.01):FieldSpec => ({key,label,min,max,step})
const price = field('price','Purchase price ($)',1)
const rate = field('rate','Interest rate (%)',0,30,.01)
const years = field('years','Amortization (years)',1,40,1)
const term = field('term','Term (years)',1,10,1)
const amount = field('amount','Mortgage balance ($)',1)
const specs: Record<CalculatorId, FieldSpec[]> = {
 'mortgage-payment-calculator': [price,field('down','Down payment ($)'),field('percent','Down payment (%)',0,100,.01),rate,term,years],
 'mortgage-renewal-calculator': [amount,field('rate','Current rate (%)',0,30,.01),field('second','Renewal rate (%)',0,30,.01),term,years],
 'compare-mortgage-rates': [amount,field('rate','First rate (%)',0,30,.01),field('second','Second rate (%)',0,30,.01),term,years],
 'mortgage-affordability-calculator': [field('income','Annual household income ($)',1),field('down','Down payment ($)'),field('debts','Monthly debt payments ($)'),field('taxes','Annual property taxes ($)'),field('heating','Monthly heating costs ($)'),field('condo','Monthly condo fees ($)'),rate,years],
 'closing-costs-calculator': [price,field('legal','Legal costs ($)'),field('registration','Registration fees ($)'),field('other','Other closing costs ($)')],
 'land-transfer-tax-calculator': [price],
}
const initial:Record<string,string> = {price:'650000',down:'130000',percent:'20',amount:'480000',rate:'4.50',second:'4.10',term:'5',years:'25',income:'145000',debts:'400',taxes:'4800',heating:'150',condo:'0',legal:'1800',registration:String(2*ontarioElectronicRegistration.fee),other:'1000'}
const number = (s:number)=>cad.format(s)
const percent = (s:number)=>`${s.toFixed(2)}%`
type Row = [string,string]
const cost = (label:string,value:number):Row => [label,number(value)]
const assumptions: Record<CalculatorId,string> = {
 'mortgage-payment-calculator': 'Estimates assume a constant rate over the selected term. Standard CMHC homeowner premiums apply to the example, and Ontario tax on the premium is paid separately. Insured amortization above 25 years has additional eligibility and premium considerations.',
 'mortgage-renewal-calculator': 'Both renewal scenarios use the same payment frequency, compounding assumption and remaining amortization. Amounts exclude switching costs and fees.',
 'compare-mortgage-rates': 'Both offers use the same balance, amortization and payment frequency. Interest savings exclude fees, penalties and changes in variable rates.',
 'mortgage-affordability-calculator': 'Estimates use 39% GDS, 44% TDS, 50% of condo fees and a 2% closing-cost reserve. Lender and insurer criteria vary. This estimate does not constitute an approval.',
 'closing-costs-calculator': 'Registration defaults to two Ontario electronic instruments, a transfer and a mortgage, using the November 2026 schedule. Replace it with your lawyer’s estimate for your transaction. The estimate excludes deposits, non-resident taxes and transaction-specific adjustments.',
 'land-transfer-tax-calculator': 'Covers Ontario one- or two-family residential transfers and standard Toronto municipal tax using the April 2026 Toronto brackets. Rebates assume full eligibility. Non-resident taxes and special exemptions are excluded.',
}

export function Calculator({id}: {id:CalculatorId}) {
 const paymentTool = id === 'mortgage-payment-calculator'
 const renewalTool = id === 'mortgage-renewal-calculator'
 const comparisonTool = id === 'compare-mortgage-rates'
 const affordabilityTool = id === 'mortgage-affordability-calculator'
 const closingTool = id === 'closing-costs-calculator'
 const taxTool = closingTool || id === 'land-transfer-tax-calculator'
 const [values,setValues] = useState<Record<string,string>>(initial)
 const [frequency,setFrequency] = useState<Frequency>('Monthly')
 const [compounding,setCompounding] = useState<Compounding>(2)
 const [province,setProvince] = useState('Ontario')
 const [municipality,setMunicipality] = useState('Other Ontario')
 const [firstTime,setFirstTime] = useState(false)
 const [homeStartEligible,setHomeStartEligible] = useState(false)

 function update(key:string,value:string) {
   setValues(previous=>{
     const next = {...previous,[key]:value}
     if (paymentTool && ['price','down','percent'].includes(key)) {
       const base = +next.price
       if (key === 'percent') next.down = value && base > 0 ? String(Math.round(base * +value) / 100) : ''
       else if (key === 'down' || key === 'price') next.percent = next.down && base > 0 ? String(Math.round(+next.down / base * 10000) / 100) : ''
     }
     return next
   })
 }

 const v = (key:string)=>Number(values[key])
 let error = ''
 let rows: Row[] = []
 let chart:{label:string,interest:number,principal:number}[] = []
 let schedule: ReturnType<typeof mortgage>['schedule'] = []

 try {
   for (const spec of specs[id]) {
     if (!values[spec.key] || !Number.isFinite(v(spec.key)) || v(spec.key) < (spec.min ?? 0) || v(spec.key) > (spec.max ?? Infinity) || (spec.step === 1 && !Number.isInteger(v(spec.key))) || Math.abs(v(spec.key) * 100 - Math.round(v(spec.key) * 100)) > .00001) throw new Error(`Enter a valid value for ${spec.label.toLowerCase()}.`)
   }
   if (paymentTool) {
     const loan = purchaseLoan(v('price'),v('down'),v('years'),homeStartEligible)
     const r = mortgage(loan.loan,v('rate'),v('years'),v('term'),frequency,compounding)
     rows = [cost('Estimated payment',r.payment),cost('Mortgage amount',loan.loan),cost('Default insurance premium',loan.premium),cost('Ontario tax on premium',loan.ontarioPremiumTax),cost('Principal paid over term',r.principal),cost('Interest over term',r.totalInterest),cost('Balance at term end',r.balance)]
     chart = [{label:'Selected term',interest:r.totalInterest,principal:r.principal}]
     schedule = r.schedule
   } else if (renewalTool || comparisonTool) {
     const a = mortgage(v('amount'),v('rate'),v('years'),v('term'),frequency,compounding)
     const b = mortgage(v('amount'),v('second'),v('years'),v('term'),frequency,compounding)
     const first = renewalTool ? 'Current' : 'First rate'
     const second = renewalTool ? 'Renewal' : 'Second rate'
     rows = [cost(`${first} payment`,a.payment),cost(`${second} payment`,b.payment),cost('Payment change (second minus first)',b.payment-a.payment),cost(`${first} term interest`,a.totalInterest),cost(`${second} term interest`,b.totalInterest),cost('Interest savings with second rate',a.totalInterest-b.totalInterest),cost(`${first} term-end balance`,a.balance),cost(`${second} term-end balance`,b.balance),cost('Term-end balance change',b.balance-a.balance)]
     chart = [{label:first,interest:a.totalInterest,principal:a.principal},{label:second,interest:b.totalInterest,principal:b.principal}]
   } else if (affordabilityTool) {
     const r = affordability({income:v('income'),down:v('down'),debts:v('debts'),taxes:v('taxes'),heating:v('heating'),condo:v('condo'),rate:v('rate'),years:v('years'),homeStartEligible,compounding})
     rows = [cost('Estimated purchasing power',r.price),cost('Estimated maximum mortgage',r.loan),cost('Estimated monthly payment',r.payment),['Qualifying rate',percent(r.qualifying)],['Gross debt service (GDS)',percent(r.gds)],['Total debt service (TDS)',percent(r.tds)],cost('Estimated cash required',r.cash)]
   } else {
     const r = transferTax(v('price'),province,municipality,firstTime)
     rows = [cost('Provincial land transfer tax',r.provincial),cost('Municipal land transfer tax',r.municipal),cost('Estimated rebates',r.rebate),cost('Net transfer tax',r.net)]
     if (closingTool) {
       const cityFee = municipality==='Toronto' ? torontoTransferAdministrationFee : 0
       rows.push(cost('Registration fees',v('registration')),cost('Legal expenses',v('legal')),cost('Other expenses',v('other')))
       if (cityFee) rows.push(cost('Toronto transfer administration fee',cityFee))
       rows.push(cost('Total estimated closing costs',r.net+v('registration')+v('legal')+v('other')+cityFee))
     }
   }
 } catch (exception) {
   error = exception instanceof Error ? exception.message : 'Check the values and try again.'
 }

 return <div className="calc-layout">
  <div className="panel"><h2>Your details</h2><div className="form-grid">
    {specs[id].map(spec=><label className="field" key={spec.key}>{spec.label}<input type="number" inputMode="decimal" min={spec.min} max={spec.max} step={spec.step} value={values[spec.key]} onChange={e=>update(spec.key,e.target.value)}/></label>)}
    {!taxTool && <>{!affordabilityTool && <label className="field">Payment frequency<select value={frequency} onChange={e=>setFrequency(e.target.value as Frequency)}>{Object.keys(frequencies).map(f=><option key={f}>{f}</option>)}</select></label>}<label className="field">Interest compounding<select value={compounding} onChange={e=>setCompounding(Number(e.target.value) as Compounding)}><option value={2}>Semi-annual</option><option value={12}>Monthly</option></select></label></>}
    {(paymentTool || affordabilityTool) && v('years') > 25 && <label className="check"><input type="checkbox" checked={homeStartEligible} onChange={e=>setHomeStartEligible(e.target.checked)}/> Eligible first-time buyer or buying a newly built home</label>}
    {taxTool && <><label className="field">Province<select value={province} onChange={e=>setProvince(e.target.value)}><option>Ontario</option><option>Other province</option></select></label><label className="field">Municipality<select value={municipality} onChange={e=>setMunicipality(e.target.value)}><option>Other Ontario</option><option>Toronto</option></select></label><label className="check"><input type="checkbox" checked={firstTime} onChange={e=>setFirstTime(e.target.checked)}/> Fully eligible first-time buyer</label></>}
  </div>{paymentTool && v('price')>0 && <p className="notice">Minimum down payment for this price {number(minimumDown(v('price')))}</p>}</div>
  <div className="panel"><h2>Estimated results</h2>{error ? <p className="notice" role="status">{error}</p> : <>
    <dl className="results" aria-live="polite">{rows.map(([label,value],i)=><div key={label}><dt>{label}</dt><dd className={i===0?'result-hero':undefined}>{value}</dd></div>)}</dl>
    {chart.length > 0 && <div className="chart" aria-label="Principal and interest comparison"><ResponsiveContainer width="100%" height="100%" minWidth={0}><BarChart data={chart}><CartesianGrid vertical={false} strokeDasharray="3 3"/><XAxis dataKey="label"/><YAxis width={64} tickFormatter={value=>`$${Math.round(value/1000)}k`}/><Tooltip formatter={value=>number(Number(value))}/><Bar dataKey="principal" name="Principal" fill="#557041"/><Bar dataKey="interest" name="Interest" fill="#BFE23A"/></BarChart></ResponsiveContainer></div>}
    {schedule.length > 0 && <details className="gap-top"><summary>Payment schedule</summary><div className="table-scroll" tabIndex={0} aria-label="Scrollable payment schedule"><table><thead><tr>{['Payment #','Payment','Principal','Interest','Balance'].map(label=><th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{schedule.map(r=><tr key={r.period}><th scope="row">{r.period}</th><td>{number(r.payment)}</td><td>{number(r.principal)}</td><td>{number(r.interest)}</td><td>{number(r.balance)}</td></tr>)}</tbody></table></div></details>}
  </>}
  <p className="notice">{assumptions[id]}</p>
  {!error && <Button type="button" variant="outline" onClick={()=>window.print()}>Print or save as PDF</Button>}</div>
 </div>
}
