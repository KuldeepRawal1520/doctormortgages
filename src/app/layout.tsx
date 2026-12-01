import type { Metadata } from 'next'
import { Header, Footer } from '@/components/shell'
import { StructuredData } from '@/components/structured-data'
import { business } from '@/config/business'
import { indexable, siteUrl } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  title: {default: 'Doctor Mortgages | Ontario Mortgage Guidance', template: '%s | Doctor Mortgages'},
  description: 'Explore Canadian mortgage options, planning calculators and home financing guides from Doctor Mortgages in Ontario.',
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  robots: {index: indexable, follow:true},
  openGraph: {siteName: business.name, locale: 'en_CA', type:'website'},
}

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en-CA"><body>{siteUrl && <StructuredData value={{'@context':'https://schema.org','@type':'WebSite',name:business.name,url:siteUrl,inLanguage:'en-CA'}}/>}<Header/><main id="main">{children}</main><Footer/></body></html>
}
