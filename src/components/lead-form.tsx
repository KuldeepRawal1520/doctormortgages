'use client'

import Script from 'next/script'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { purposes } from '@/config/rates'
import { createLeadSchema, type Lead, type LeadMode } from '@/lib/lead-schema'
import { Button } from './ui/button'

type Turnstile = {render: (element:HTMLElement, options:Record<string, unknown>)=>string, reset:(id:string)=>void, remove:(id:string)=>void}
const turnstile = () => (window as Window & {turnstile?: Turnstile}).turnstile

export function LeadForm({enabled, mode, siteKey}: {enabled:boolean,mode:LeadMode,siteKey?: string}) {
  const {register,handleSubmit,setError,reset,formState:{errors,isSubmitting}} = useForm<Lead>({defaultValues:{name:'',email:'',phone:'',purpose:'Purchase',preferredTime:'',message:'',consent:false,website:''}})
  const [token,setToken] = useState('')
  const [ready,setReady] = useState(false)
  const [feedback,setFeedback] = useState('')
  const mount = useRef<HTMLDivElement>(null)
  const widget = useRef<string | undefined>(undefined)
  useEffect(() => {
    const client = turnstile()
    if (!enabled || !ready || !siteKey || !mount.current || !client) return
    const id = client.render(mount.current,{sitekey:siteKey, action:'mortgage_inquiry', callback:setToken,'expired-callback':()=>setToken(''),'error-callback':()=>setFeedback('Verification is unavailable. Please call or email us.')})
    widget.current = id
    return () => {client.remove(id);widget.current=undefined}
  }, [enabled,ready,siteKey])

  async function submit(values: Lead) {
    setFeedback('')
    const parsed = createLeadSchema(mode).safeParse(values)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) setError(issue.path[0] as keyof Lead,{message:issue.message},{shouldFocus:true})
      return
    }
    if (!token) {setFeedback('Complete the verification to continue.');return}
    try {
      const response = await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lead:parsed.data,token,mode})})
      if (!response.ok) {setFeedback(response.status===429?'Too many attempts. Try again later.':response.status===409?'An identical request is being processed. Wait a moment before retrying.':'Your request could not be sent. Try again or contact us directly.');return}
      reset()
      setFeedback('Your inquiry was sent. Meet Patel can respond using the details you provided.')
    } catch {
      setFeedback('Your request could not be sent. Try again or contact us directly.')
    } finally {
      if (widget.current) turnstile()?.reset(widget.current)
      setToken('')
    }
  }

  if (!enabled || !siteKey) return <div className="panel"><h2>{mode} request</h2><p>Online requests are currently unavailable. Call or email Meet Patel to discuss your mortgage.</p><div className="actions"><Link className="text-link" href="/contact">Contact options</Link></div></div>
  return <div className="panel"><h2>{mode} request</h2>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={()=>setReady(true)} onError={()=>setFeedback('Verification is unavailable. Please call or email us.')}/>
    <form onSubmit={handleSubmit(submit)} noValidate>
      <div className="form-grid">
        <label className="field">Name<input autoComplete="name" maxLength={100} {...register('name')} aria-invalid={!!errors.name}/>{errors.name && <span className="field-error" role="alert">{errors.name.message}</span>}</label>
        <label className="field">Email<input autoComplete="email" type="email" maxLength={254} {...register('email')} aria-invalid={!!errors.email}/>{errors.email && <span className="field-error" role="alert">{errors.email.message}</span>}</label>
        <label className="field">{mode==='Callback'?'Phone (required)':'Phone (optional)'}<input type="tel" required={mode==='Callback'} autoComplete="tel" maxLength={30} {...register('phone')} aria-invalid={!!errors.phone}/>{errors.phone && <span className="field-error" role="alert">{errors.phone.message}</span>}</label>
        <label className="field">Mortgage purpose<select {...register('purpose')}>{[...purposes,'Other'].map(p=><option key={p}>{p}</option>)}</select></label>
        <label className="field">Preferred callback time (optional)<input maxLength={100} {...register('preferredTime')}/></label>
      </div>
      <label className="field gap-top">Message (optional)<textarea maxLength={1000} rows={3} {...register('message')}/></label>
      <p className="notice">Keep your message general. Use an approved secure channel for identity documents or financial records.</p>
      <label hidden>Website<input tabIndex={-1} autoComplete="off" {...register('website')}/></label>
      <label className="check"><input type="checkbox" {...register('consent')} aria-invalid={!!errors.consent}/><span>I agree to be contacted about this request. Read the <Link className="text-link" href="/legal/privacy">privacy policy</Link>.</span></label>
      {errors.consent && <p className="field-error" role="alert">{errors.consent.message}</p>}
      <div className="gap-top" ref={mount}/>
      <div className="actions"><Button disabled={isSubmitting} type="submit">{isSubmitting ? 'Sending…':'Send request'}</Button></div>
      {feedback && <p className="notice" role="status">{feedback}</p>}
    </form></div>
}
