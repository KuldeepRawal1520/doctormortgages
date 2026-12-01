'use client'

import Link from 'next/link'
import { useState } from 'react'
import { posts } from '@/config/blog'
import { Button } from './ui/button'
export function BlogList() {
 const [category,setCategory]=useState('')
 const [query,setQuery]=useState('')
 const [limit,setLimit]=useState(3)
 const categories=[...new Set(posts.map(post=>post.category))]
 const filtered=posts.filter(post=>(!category||post.category===category)&&`${post.title} ${post.description}`.toLowerCase().includes(query.trim().toLowerCase()))
 return <><div className="form-grid"><label className="field">Search articles<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(3)}}/></label><label className="field">Category<select value={category} onChange={e=>{setCategory(e.target.value);setLimit(3)}}><option value="">All topics</option>{categories.map(item=><option key={item}>{item}</option>)}</select></label></div><div className="grid gap-top">{filtered.slice(0,limit).map(post=><Link className="card" href={`/blog/${post.slug}`} key={post.slug}><small><time dateTime={post.date}>{post.date}</time> · {post.category}</small><h3>{post.title}</h3><p>{post.description}</p></Link>)}</div>{!filtered.length&&<p className="notice" role="status">No articles match your search.</p>}{filtered.length>limit&&<Button className="gap-top" onClick={()=>setLimit(limit+3)}>Load more articles</Button>}</>
}
