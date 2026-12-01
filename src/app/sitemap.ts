import type { MetadataRoute } from 'next'
import { searchIndex, siteUrl } from '@/lib/site'
export default function sitemap(): MetadataRoute.Sitemap {
 if (!siteUrl) return []
 return [...new Set(['/', '/mortgages','/tools','/education','/blog',...searchIndex.map(item=>item.href)])].map(path=>({url:new URL(path,siteUrl).href}))
}
