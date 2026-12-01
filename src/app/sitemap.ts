import type { MetadataRoute } from 'next'
import { indexable, searchIndex, siteUrl } from '@/lib/site'
export default function sitemap(): MetadataRoute.Sitemap {
 if (!indexable || !siteUrl) return []
 return [...new Set(['/', '/mortgages','/tools','/education','/blog',...searchIndex.map(item=>item.href)])].map(path=>({url:new URL(path,siteUrl).href}))
}
