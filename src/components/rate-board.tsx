'use client'

import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { rateFilterDefinitions, type Rate } from '@/config/rates'
import { historicalRates, historicalRatesSource } from '@/config/rate-history'

export function RateBoard({rates}: {rates:readonly Rate[]}) {
 const [selected,setSelected] = useState<Record<string,string>>({})
 const [range,setRange] = useState(6)
 const observations = historicalRates.slice(-range*12)
 const [line,setLine] = useState('Both')
 const filters = rateFilterDefinitions(rates)
 const show = rates.filter(rate=>filters.every(({key})=>!selected[key] || selected[key]===String(rate[key])))
 return <>
  <div className="panel"><h2>Compare mortgage rates</h2><div className="form-grid">{filters.map(({key,label,options})=><label className="field" key={key}>{label}<select value={selected[key]||''} onChange={event=>setSelected({...selected,[key]:event.target.value})}><option value="">All</option>{options.map(option=><option value={option} key={option}>{key==='term'?`${option} years`:option}</option>)}</select></label>)}</div>
  <div className="table-scroll" tabIndex={0} aria-label="Scrollable mortgage rate table"><table><thead><tr>{['Rate','Term','Type','Purpose','Insurance','Province','Data status','Updated','Eligibility'].map(text=><th key={text} scope="col">{text}</th>)}</tr></thead><tbody>{show.map(r=><tr key={r.id}><th scope="row">{r.value.toFixed(2)}%</th><td>{r.term} years</td><td>{r.type}</td><td>{r.purpose}</td><td>{r.classification}</td><td>{r.province}</td><td>{r.status==='approved'?(r.promotional?'Approved promotion':'Approved'):'Illustrative'}</td><td><time dateTime={r.updatedAt}>{r.updatedAt}</time></td><td>{r.eligibility??'See rate assumptions'}</td></tr>)}</tbody></table></div>
  {!show.length && <p className="notice" role="status">No rates match these filters.</p>}
  <p className="notice">{rates.some(rate=>rate.status==='illustrative')?'Illustrative figures demonstrate how rates can be compared. ':''}Availability and actual rates depend on lender, property, mortgage purpose and qualification.</p></div>
  <div className="panel gap-top"><h2>Historical mortgage rates</h2><p>Monthly Canadian chartered bank averages for insured mortgages, through September 2026. Fixed covers terms of five years and longer. These figures are historical market data. <a className="text-link" href={historicalRatesSource}>Bank of Canada series</a></p><div className="form-grid gap-top"><label className="field">Years shown<select value={range} onChange={e=>setRange(+e.target.value)}><option value={3}>3 years</option><option value={6}>6 years</option></select></label><label className="field">Series<select value={line} onChange={e=>setLine(e.target.value)}>{['Both','Fixed','Variable'].map(t=><option key={t}>{t}</option>)}</select></label></div>
  <div className="chart"><ResponsiveContainer width="100%" height="100%" minWidth={0}><LineChart data={observations}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month" minTickGap={25}/><YAxis unit="%"/><Tooltip formatter={value=>`${value}%`}/><Legend/>{line!=='Variable' && <Line dataKey="fixed" name="Fixed" stroke="#496536" strokeWidth={3}/>}{line!=='Fixed' && <Line dataKey="variable" name="Variable" stroke="#9e2520" strokeWidth={3}/>}</LineChart></ResponsiveContainer></div>
  <details><summary>Read chart data</summary><div className="table-scroll"><table><thead><tr><th>Month</th>{line!=='Variable'&&<th>Fixed</th>}{line!=='Fixed'&&<th>Variable</th>}</tr></thead><tbody>{observations.map(row=><tr key={row.month}><th scope="row">{row.month}</th>{line!=='Variable'&&<td>{row.fixed}%</td>}{line!=='Fixed'&&<td>{row.variable}%</td>}</tr>)}</tbody></table></div></details></div>
 </>
}
