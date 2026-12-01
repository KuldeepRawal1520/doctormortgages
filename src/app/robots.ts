import type { MetadataRoute } from 'next'
import { indexable, siteUrl } from '@/lib/site'
export default function robots(): MetadataRoute.Robots {
 return {rules:{userAgent:'*',...(indexable?{allow:'/'}:{disallow:'/'})},sitemap:siteUrl?new URL('/sitemap.xml',siteUrl).href:undefined}
}
