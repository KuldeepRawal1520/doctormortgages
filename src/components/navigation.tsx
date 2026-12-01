'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, ChevronDown, Menu, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { BookingButton } from './booking-button'
import { Button } from './ui/button'

type MenuItem = { title:string, href:string }
export function Navigation({groups}: {groups:{title:string,href:string,items:MenuItem[]}[]}) {
  const path = usePathname()
  const [mobile, setMobile] = useState(false)
  const [open, setOpen] = useState('')
  const root = useRef<HTMLElement>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen('')
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])
  return <nav ref={root} className="navigation" aria-label="Main navigation" onKeyDown={event => {
    if (event.key === 'Escape' && (open || mobile)) {
      setOpen('')
      if (open) trigger.current?.focus()
      else {
        setMobile(false)
        mobileTrigger.current?.focus()
      }
    }
  }}>
    <Link className="icon-button mobile-search" href="/search" aria-label="Search"><Search size={20}/></Link>
    <button ref={mobileTrigger} type="button" className="icon-button menu-toggle" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} aria-controls="main-menu" onClick={() => {setMobile(!mobile); setOpen('')}}>{mobile ? <X/> : <Menu/>}</button>
    <div className={mobile ? 'menu-links mobile-open' : 'menu-links'} id="main-menu">
      <Link className="mobile-home" href="/" aria-current={path === '/' ? 'page' : undefined} onClick={()=>{setMobile(false);setOpen('')}}>Home</Link>
      <Link href="/rates" aria-current={path === '/rates' ? 'page' : undefined} onClick={()=>{setMobile(false);setOpen('')}}>Rates</Link>
      {groups.map((group, index) => <div className="menu-group" key={group.href}>
        <button type="button" className="menu-button" aria-expanded={open === group.href} aria-controls={`menu-${index}`} onClick={event => {trigger.current = event.currentTarget; setOpen(open === group.href ? '' : group.href)}}>{group.title}<ChevronDown size={14}/></button>
        <div className="mega-menu" id={`menu-${index}`} hidden={open !== group.href}>
          <Link className="mega-title" href={group.href} onClick={()=>{setOpen('');setMobile(false)}}>{group.title} overview <ArrowUpRight size={17}/></Link>
          <div className="mega-links">{group.items.map(item => <Link key={item.href} href={item.href} onClick={()=>{setOpen('');setMobile(false)}}>{item.title}</Link>)}</div>
        </div>
      </div>)}
      <Link href="/about" onClick={()=>{setMobile(false);setOpen('')}} aria-current={path === '/about' ? 'page' : undefined}>About</Link>
      <Link href="/contact" onClick={()=>{setMobile(false);setOpen('')}} aria-current={path === '/contact' ? 'page' : undefined}>Contact</Link>
      <Link className="icon-button desktop-search" href="/search" aria-label="Search"><Search size={19}/></Link>
      <Button asChild><Link href="/apply" onClick={()=>{setMobile(false);setOpen('')}}>Apply now <ArrowUpRight size={17}/></Link></Button>
      <BookingButton variant="lime"/>
    </div>
  </nav>
}
