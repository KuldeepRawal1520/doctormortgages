'use client'
import Script from 'next/script'
import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from './ui/button'
import { deliveryTime, reminderIntervals } from '@/lib/reminder-schema'

type Widget = {render:(element:HTMLElement,options:Record<string,unknown>)=>string,reset:(id:string)=>void,remove:(id:string)=>void}
const widgetClient = () => (window as Window & {turnstile?:Widget}).turnstile

export function ReminderSignup({siteKey}: {siteKey:string}) {
 const [token,setToken]=useState('')
 const [ready,setReady]=useState(false)
 const [feedback,setFeedback]=useState('')
 const [busy,setBusy]=useState(false)
 const mount=useRef<HTMLDivElement>(null)
 const widget=useRef<string|undefined>(undefined)
 useEffect(()=>{
  const provider=widgetClient()
  if (!provider||!ready||!mount.current) return
  const id=provider.render(mount.current,{sitekey:siteKey,action:'renewal_reminder',callback:setToken,'expired-callback':()=>setToken(''),'error-callback':()=>setFeedback('Verification is unavailable.')})
  widget.current=id
  return ()=>{provider.remove(id);widget.current=undefined}
 },[siteKey,ready])

 async function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  if (busy) return
  const form=event.currentTarget
  const data=new FormData(form)
  const maturityDate=String(data.get('maturityDate'))
  const leadDays=Number(data.get('leadDays'))
  if (!deliveryTime(maturityDate,leadDays,Date.now())) {setFeedback('Choose a maturity date and interval that create a future reminder within ten years.');return}
  if (!token) {setFeedback('Complete verification before signing up.');return}
  setBusy(true);setFeedback('')
  try {
   const response=await fetch('/api/renewal-reminders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    name:String(data.get('name')),email:String(data.get('email')),maturityDate,leadDays,consent:data.get('consent')==='on',website:String(data.get('website')),token,
   })})
   if (!response.ok) {setFeedback(response.status===429?'Too many attempts. Try again later.':'We could not start your reminder. Check your details and try again.');return}
   form.reset()
   setFeedback('Check your inbox for the confirmation link. A reminder is scheduled after you confirm.')
  } catch {setFeedback('We could not start your reminder. Please try again.')}
  finally {setBusy(false);setToken('');if(widget.current)widgetClient()?.reset(widget.current)}
 }

 return <form className="panel prose gap-top no-print" onSubmit={submit}><h2>Email reminder signup</h2>
  <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={()=>setReady(true)} onError={()=>setFeedback('Verification is unavailable.')}/>
  <div className="form-grid">
   <label className="field">Name<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
   <label className="field">Email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
   <label className="field">Mortgage maturity date<input name="maturityDate" required type="date"/></label>
   <label className="field">Email reminder interval<select name="leadDays">{[...reminderIntervals].reverse().map(days=><option key={days} value={days}>{days} days before maturity</option>)}</select></label>
  </div><label hidden>Website<input name="website" autoComplete="off" tabIndex={-1}/></label>
  <label className="check gap-top"><input name="consent" required type="checkbox"/><span>I agree to receive a confirmation and one mortgage renewal reminder. Read the <Link href="/legal/privacy">privacy policy</Link>.</span></label>
  <div className="gap-top" ref={mount}/>
  <div className="actions"><Button disabled={busy} type="submit">{busy?'Submitting…':'Request email reminder'}</Button></div>
  {feedback&&<p role="status">{feedback}</p>}
 </form>
}

export function ReminderConfirmation() {
 const [status,setStatus]=useState('')
 const [busy,setBusy]=useState(false)
 const [done,setDone]=useState(false)
 async function confirm() {
  const token=window.location.hash.slice(1)
  if (!/^[a-f0-9]{64}$/.test(token)) {setStatus('Open the link from your reminder email.');return}
  setBusy(true)
  try {
   const result=await fetch('/api/renewal-reminders/confirm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})})
   if (!result.ok) {setStatus(result.status===410?'The confirmation link has expired or was already used.':'We could not confirm the reminder. Try again later.');return}
   window.history.replaceState(null,'',window.location.pathname)
   setDone(true)
   setStatus('Your mortgage renewal reminder is confirmed.')
  } catch {setStatus('We could not confirm the reminder. Try again later.')}
  finally {setBusy(false)}
 }
 return <div className="panel">{!done&&<Button onClick={confirm} disabled={busy}>{busy?'Confirming…':'Confirm email reminder'}</Button>}{status&&<p className="notice" role="status">{status}</p>}</div>
}
