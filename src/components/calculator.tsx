'use client'

import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { affordability, cad, frequencies, minimumDown, mortgage, purchaseLoan, transferTax, type Compounding, type Frequency } from '@/lib/finance'
import { Button } from './ui/button'

type FieldSpec = {key:string,label:string,min?:number,max?:number,step?:number}
const field = (key:string,label:string,min=0,max=100000000,step=1):FieldSpec => ({key,label,min,max,step})
const price = field('price','Purchase price ($)',1)
const rate = field('rate','Interest rate (%)',0,30,.01)
const years = field('years','Amortization (years)',1,40)
const term = field('term','Term (years)',1,10)
const amount = field('amount','Mortgage balance ($)',1)
const specs: FieldSpec[][] = [
 [price,field('down','Down payment ($)'),field('percent','Down payment (%)',0,99.99,.01),rate,term,years],
 [amount,field('rate','Current rate (%)',0,30,.01),field('second','Renewal rate (%)',0,30,.01),term,years],
 [amount,field('rate','First rate (%)',0,30,.01),field('second','Second rate (%)',0,30,.01),term,years],
 [field('income','Annual household income ($)',1),field('down','Down payment ($)'),field('debts','Monthly debt payments ($)'),field('taxes','Annual property taxes ($)'),field('heating','Monthly heating costs ($)'),field('condo','Monthly condo fees ($)'),rate,years],
 [price,field('legal','Legal costs ($)'),field('registration','Registration fees ($)'),field('other','Other closing costs ($)')],
 [price],
]
const initial:Record<string,string> = {price:'650000',down:'130000',percent:'20',amount:'480000',rate:'4.50',second:'4.10',term:'5',years:'25',income:'145000',debts:'400',taxes:'4800',heating:'150',condo:'0',legal:'1800',registration:'200',other:'1000'}
const number = (s:number)=>cad.format(s)
const percent = (s:number)=>`${s.toFixed(2)}%`
type Row = [string,string]
const cost = (label:string,value:number):Row => [label,number(value)]
const assumptions = [
 'Estimates assume a constant rate over the selected term. Standard CMHC homeowner premiums apply to the example, and Ontario tax on the premium is paid separately. Insured amortization above 25 years has additional eligibility and premium considerations.',
 'Both renewal scenarios use the same payment frequency, compounding assumption and remaining amortization. Amounts exclude switching costs and fees.',
 'Both offers use the same balance, amortization and payment frequency. Interest savings exclude fees, penalties and changes in variable rates.',
 'Estimates use 39% GDS, 44% TDS, 50% of condo fees and a 2% closing-cost reserve. Lender and insurer criteria vary. This estimate does not constitute an approval.',
 'Enter registration and legal fees from your quotes. The estimate excludes deposits, non-resident taxes, sales taxes and transaction-specific adjustments.',
 'Covers Ontario one- or two-family residential transfers and standard Toronto municipal tax within the supported price range. Rebates assume full eligibility. Non-resident taxes and special exemptions are excluded.',
]

export function Calculator({index}: {index:number}) {
 const [values,setValues] = useState<Record<string,string>>(index === 0 ? {...initial,years:'25'} : initial)
 const [frequency,setFrequency] = useState<Frequency>('Monthly')
 const [compounding,setCompounding] = useState<Compounding>(2)
 const [province,setProvince] = useState('Ontario')
 const [municipality,setMunicipality] = useState('Other Ontario')
 const [firstTime,setFirstTime] = useState(false)

 function update(key:string,value:string) {
   setValues(previous=>{
     const next = {...previous,[key]:value}
     if (index === 0 && ['price','down','percent'].includes(key)) {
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
   for (const spec of specs[index]) {
     if (!values[spec.key] || !Number.isFinite(v(spec.key)) || v(spec.key) < (spec.min ?? 0) || v(spec.key) > (spec.max ?? Infinity)) throw new Error(`Enter a valid value for ${spec.label.toLowerCase()}.`)
   }
   if (index === 0) {
     const loan = purchaseLoan(v('price'),v('down'))
     if (loan.premium && v('years') > 25) throw new Error('This tool models insured purchases up to 25 years. Ask about 30-year eligibility and premiums.')
     const r = mortgage(loan.loan,v('rate'),v('years'),v('term'),frequency,compounding)
     rows = [cost('Estimated payment',r.payment),cost('Mortgage amount',loan.loan),cost('Default insurance premium',loan.premium),cost('Ontario tax on premium',loan.ontarioPremiumTax),cost('Principal paid over term',r.principal),cost('Interest over term',r.totalInterest),cost('Balance at term end',r.balance)]
     chart = [{label:'Selected term',interest:r.totalInterest,principal:r.principal}]
     schedule = r.schedule
   } else if (index === 1 || index === 2) {
     const a = mortgage(v('amount'),v('rate'),v('years'),v('term'),frequency,compounding)
     const b = mortgage(v('amount'),v('second'),v('years'),v('term'),frequency,compounding)
     const first = index === 1 ? 'Current' : 'First rate'
     const second = index === 1 ? 'Renewal' : 'Second rate'
     rows = [cost(`${first} payment`,a.payment),cost(`${second} payment`,b.payment),cost('Payment change (second minus first)',b.payment-a.payment),cost(`${first} term interest`,a.totalInterest),cost(`${second} term interest`,b.totalInterest),cost('Interest savings with second rate',a.totalInterest-b.totalInterest),cost(`${first} term-end balance`,a.balance),cost(`${second} term-end balance`,b.balance),cost('Term-end balance change',b.balance-a.balance)]
     chart = [{label:first,interest:a.totalInterest,principal:a.principal},{label:second,interest:b.totalInterest,principal:b.principal}]
   } else if (index === 3) {
     if (v('years') > 25) throw new Error('The affordability estimate uses amortizations up to 25 years.')
     const r = affordability({income:v('income'),down:v('down'),debts:v('debts'),taxes:v('taxes'),heating:v('heating'),condo:v('condo'),rate:v('rate'),years:v('years')})
     rows = [cost('Estimated purchasing power',r.price),cost('Estimated maximum mortgage',r.loan),cost('Estimated monthly payment',r.payment),['Qualifying rate',percent(r.qualifying)],['Gross debt service (GDS)',percent(r.gds)],['Total debt service (TDS)',percent(r.tds)],cost('Estimated cash required',r.cash)]
   } else {
     const r = transferTax(v('price'),province,municipality,firstTime)
     rows = [cost('Provincial land transfer tax',r.provincial),cost('Municipal land transfer tax',r.municipal),cost('Estimated rebates',r.rebate),cost('Net transfer tax',r.net)]
     if (index === 4) rows.push(cost('Registration fees',v('registration')),cost('Legal expenses',v('legal')),cost('Other expenses',v('other')),cost('Total estimated closing costs',r.net+v('registration')+v('legal')+v('other')))
   }
 } catch (exception) {
   error = exception instanceof Error ? exception.message : 'Check the values and try again.'
 }

 return <div className="calc-layout">
  <div className="panel"><h2>Your details</h2><div className="form-grid">
    {specs[index].map(spec=><label className="field" key={spec.key}>{spec.label}<input type="number" inputMode="decimal" min={spec.min} max={spec.max} step={spec.step} value={values[spec.key]} onChange={e=>update(spec.key,e.target.value)}/></label>)}
    {index < 3 && <><label className="field">Payment frequency<select value={frequency} onChange={e=>setFrequency(e.target.value as Frequency)}>{Object.keys(frequencies).map(f=><option key={f}>{f}</option>)}</select></label><label className="field">Interest compounding<select value={compounding} onChange={e=>setCompounding(Number(e.target.value) as Compounding)}><option value={2}>Semi-annual</option><option value={12}>Monthly</option></select></label></>}
    {index >= 4 && <><label className="field">Province<select value={province} onChange={e=>setProvince(e.target.value)}><option>Ontario</option><option>Other province</option></select></label><label className="field">Municipality<select value={municipality} onChange={e=>setMunicipality(e.target.value)}><option>Other Ontario</option><option>Toronto</option></select></label><label className="check"><input type="checkbox" checked={firstTime} onChange={e=>setFirstTime(e.target.checked)}/> Fully eligible first-time buyer</label></>}
  </div>{index===0 && v('price')>0 && <p className="notice">Minimum down payment for this price {number(minimumDown(v('price')))}</p>}</div>
  <div className="panel"><h2>Estimated results</h2>{error ? <p className="notice" role="status">{error}</p> : <>
    <dl className="results" aria-live="polite">{rows.map(([label,value],i)=><div key={label}><dt>{label}</dt><dd className={i===0?'result-hero':undefined}>{value}</dd></div>)}</dl>
    {chart.length > 0 && <div className="chart" aria-label="Principal and interest comparison"><ResponsiveContainer width="100%" height="100%" minWidth={0}><BarChart data={chart}><CartesianGrid vertical={false} strokeDasharray="3 3"/><XAxis dataKey="label"/><YAxis width={64} tickFormatter={value=>`$${Math.round(value/1000)}k`}/><Tooltip formatter={value=>number(Number(value))}/><Bar dataKey="principal" name="Principal" fill="#557041"/><Bar dataKey="interest" name="Interest" fill="#BFE23A"/></BarChart></ResponsiveContainer></div>}
    {schedule.length > 0 && <details className="gap-top"><summary>Payment schedule</summary><div className="table-scroll" tabIndex={0} aria-label="Scrollable payment schedule"><table><thead><tr>{['Payment #','Principal','Interest','Balance'].map(label=><th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{schedule.map(r=><tr key={r.period}><th scope="row">{r.period}</th><td>{number(r.principal)}</td><td>{number(r.interest)}</td><td>{number(r.balance)}</td></tr>)}</tbody></table></div></details>}
  </>}
  <p className="notice">{assumptions[index]}</p>
  {!error && <Button type="button" variant="outline" onClick={()=>window.print()}>Print or save as PDF</Button>}</div>
 </div>
}
