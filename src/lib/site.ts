import { articles, services } from '@/config/content'
import { calculators, digitalTools } from '@/config/calculators'
import { posts } from '@/config/blog'
import { approvedHttpsUrl } from '@/config/business'

export const siteUrl = approvedHttpsUrl(process.env.SITE_URL) ?? approvedHttpsUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
export const indexable = process.env.SITE_INDEXABLE === 'true' && Boolean(approvedHttpsUrl(process.env.SITE_URL)) && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
export const searchIndex = [
 {title:'Mortgage rates',href:'/rates',description:'Compare example rates'},
 {title:'About Meet Patel',href:'/about',description:'Ontario mortgage agent and brokerage information'},
 {title:'Contact',href:'/contact',description:'Phone, email and consultation information'},
 {title:'Apply now',href:'/apply',description:'Mortgage application and inquiry options'},
 ...services.map(([slug,title,description])=>({title,description,href:`/mortgages/${slug}`})),
 ...articles.map(([slug,title,,description])=>({title,description,href:`/education/${slug}`})),
 ...[...calculators,...digitalTools].map(({id,title,description})=>({title,description,href:`/tools/${id}`})),
 ...posts.map(({slug,title,description})=>({title,description,href:`/blog/${slug}`})),
]
