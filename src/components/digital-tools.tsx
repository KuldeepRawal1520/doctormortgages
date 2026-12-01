'use client'

import { useState, useSyncExternalStore } from 'react'
import { Button } from './ui/button'
import { reminderDate } from '@/lib/renewal-reminder'

const checklist = [
 ['Income','Recent pay statements','Employment letter or business income records','Recent notices of assessment'],
 ['Down payment','Recent statements showing available funds','Deposit receipt if you made an offer','Gift letter if applicable'],
 ['Property and mortgage','Purchase agreement and listing','Current mortgage statement if applicable','Property tax and condo fee information'],
] as const
const glossary = [
 ['Amortization','The estimated time required to repay the mortgage under the payment assumptions.'],
 ['Appraisal','An estimate of a property’s market value. A lender can request one when assessing financing.'],
 ['Bridge financing','Temporary financing that may cover a purchase-closing cash gap until expected sale proceeds arrive.'],
 ['Default insurance','Insurance that protects a lender against mortgage default.'],
 ['Equity','The value of a property minus debt secured against it.'],
 ['Fixed rate','A contractual interest rate that stays the same during the term.'],
 ['Gross debt service','The share of gross income used for mortgage payments and certain housing expenses.'],
 ['Holdback','Funds retained by a lender until specified work or documentation is complete.'],
 ['Pre-approval','A lender’s conditional assessment of how much you may be eligible to borrow.'],
 ['Prepayment privilege','An allowance to make additional payments within your mortgage agreement.'],
 ['Prime rate','A lending benchmark that many variable-rate mortgages reference.'],
 ['Qualifying rate','The rate a lender uses to evaluate affordability when assessing an application.'],
 ['Straight switch','A transfer to another lender at renewal that keeps the existing amount and remaining repayment schedule within applicable rules.'],
 ['Term','The duration of the current mortgage contract.'],
 ['Total debt service','The share of gross income allocated to housing costs and other debt obligations.'],
 ['Variable rate','An interest rate that can change during the term, often in relation to lender prime.'],
] as const

const checklistItems = checklist.flatMap(([, ...items]) => items)
const checklistSnapshot = () => {
 try {return window.localStorage.getItem('dm-checklist') ?? '[]'} catch {return '[]'}
}
const emptyChecklist = () => '[]'
const subscribeChecklist = (notify: () => void) => {
 window.addEventListener('storage',notify)
 return () => window.removeEventListener('storage',notify)
}

export function MortgageChecklist() {
 const snapshot = useSyncExternalStore(subscribeChecklist,checklistSnapshot,emptyChecklist)
 const [fallback,setFallback] = useState<string[]>()
 let stored: unknown
 try {stored=JSON.parse(snapshot)} catch {stored=[]}
 const selected = fallback ?? checklistItems.filter(item=>Array.isArray(stored) && stored.includes(item))
 function toggle(item:string) {
   const next = selected.includes(item) ? selected.filter(value=>value!==item) : [...selected,item]
   try {
     window.localStorage.setItem('dm-checklist',JSON.stringify(next))
     window.dispatchEvent(new Event('storage'))
   } catch {setFallback(next)}
 }
 return <div className="prose"><p aria-live="polite">{selected.length} of {checklistItems.length} items checked</p>{checklist.map(([category,...items])=><div className="panel gap-top" key={category}><h2>{category}</h2>{items.map(item=><label key={item} className="check"><input type="checkbox" checked={selected.includes(item)} onChange={()=>toggle(item)}/>{item}</label>)}</div>)}<div className="actions"><Button onClick={()=>window.print()}>Print or save as PDF</Button></div></div>
}

export function RenewalReminder({emailEnabled=false}: {emailEnabled?:boolean}) {
 const [date,setDate] = useState('')
 const [days,setDays] = useState('120')
 const [feedback,setFeedback] = useState('')
 function download() {
   const reminder = reminderDate(date,Number(days))
   const nowDate = new Date()
   const today = [nowDate.getFullYear(),String(nowDate.getMonth()+1).padStart(2,'0'),String(nowDate.getDate()).padStart(2,'0')].join('-')
   if(!reminder || reminder <= today) {
     setFeedback('Choose a renewal date and lead time that create a future reminder.')
     return
   }
   const day=reminder.replaceAll('-','')
   const now=nowDate.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z')
   const title='Review your mortgage renewal'
   const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Doctor Mortgages//Renewal Reminder//EN','BEGIN:VEVENT',`UID:${crypto.randomUUID()}@doctor-mortgages`,`DTSTAMP:${now}`,`DTSTART;VALUE=DATE:${day}`,`SUMMARY:${title}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY',`DESCRIPTION:${title}`,'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
   const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}))
   const link=document.createElement('a')
   link.href=url;link.download='mortgage-renewal.ics';link.click()
   setTimeout(()=>URL.revokeObjectURL(url),1000)
   setFeedback('Open the downloaded calendar file to add the reminder.')
 }
 return <div className="panel prose"><h2>Calendar reminder</h2>{!emailEnabled && <p className="notice">Email reminders are currently unavailable. Add a reminder to your own calendar below.</p>}<div className="form-grid"><label className="field">Mortgage maturity date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="field">Remind me before maturity<select value={days} onChange={e=>setDays(e.target.value)}><option value={120}>120 days</option><option value={90}>90 days</option><option value={60}>60 days</option><option value={30}>30 days</option></select></label></div><div className="actions"><Button onClick={download}>Download calendar reminder</Button></div>{feedback&&<p className="notice" role="status">{feedback}</p>}</div>
}

export function Glossary() {
 const [query,setQuery] = useState('')
 const results=glossary.filter(row=>row.join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="prose"><label className="field">Find a term<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search glossary"/></label><dl className="gap-top">{results.map(([term,meaning])=><div className="panel gap-top" key={term}><dt><strong>{term}</strong></dt><dd>{meaning}</dd></div>)}</dl>{!results.length&&<p role="status">No terms match your search.</p>}</div>
}
