'use client'

import { useState } from 'react'
import Link from 'next/link'
export function SiteSearch({entries}: {entries:{title:string,href:string,description:string}[]}) {
 const [query,setQuery] = useState('')
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean)
 const hits=terms.length ? entries.filter(item=>terms.every(word=>`${item.title} ${item.description}`.toLowerCase().includes(word))) : entries.slice(0,4)
 return <><label className="field">Search by topic<input type="search" placeholder="Example: renewal" value={query} onChange={e=>setQuery(e.target.value)}/></label><p className="gap-top" role="status">{terms.length ? `${hits.length} ${hits.length===1 ? 'result' : 'results'}` : 'Suggested pages'}</p><ul className="gap-top">{hits.map(hit=><li className="panel gap-top" key={hit.href}><Link className="text-link" href={hit.href}>{hit.title}</Link><p>{hit.description}</p></li>)}</ul></>
}
