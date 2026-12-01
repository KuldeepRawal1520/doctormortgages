'use client'

import Link from 'next/link'
import { CalendarDays, ExternalLink, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { business } from '@/config/business'
import { Button } from './ui/button'

export function BookingButton({variant='primary'}: {variant?:'primary'|'lime'|'outline'}) {
 const id=useId()
 const dialog=useRef<HTMLDialogElement>(null)
 const trigger=useRef<HTMLAnchorElement>(null)
 const [embed,setEmbed]=useState('')
 return <>
  <Button asChild variant={variant}><a ref={trigger} href={business.calendly} aria-haspopup="dialog" aria-controls={id} onClick={event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!dialog.current?.showModal) return
   try {dialog.current.showModal()} catch {return}
   event.preventDefault()
   const url=new URL(business.calendly)
   url.searchParams.set('embed_domain',window.location.hostname)
   url.searchParams.set('embed_type','Inline')
   setEmbed(url.href)
  }}>Book a Free Consultation <CalendarDays size={16} aria-hidden="true"/></a></Button>
  <dialog id={id} ref={dialog} className="booking-dialog" aria-labelledby={`${id}-title`} onClose={()=>{setEmbed(''); trigger.current?.focus()}}>
   <div className="booking-heading">
    <h2 id={`${id}-title`}>Book a Free Consultation</h2>
    <button type="button" className="icon-button" aria-label="Close booking" onClick={()=>dialog.current?.close()}><X size={21}/></button>
    <p>Choose a time with Meet Patel. <Link className="text-link" href={business.calendly} target="_blank" rel="noopener noreferrer">Open in Calendly <ExternalLink size={14} aria-hidden="true"/></Link></p>
   </div>
   {embed&&<iframe title="Calendly consultation booking" src={embed} referrerPolicy="strict-origin-when-cross-origin"/>}
  </dialog>
 </>
}
