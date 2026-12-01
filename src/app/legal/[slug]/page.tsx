import { notFound } from 'next/navigation'
import { PageHero } from '@/components/blocks'
import { legal } from '@/components/shell'
import { business } from '@/config/business'
import Link from 'next/link'

const policies: Record<typeof legal[number][0], string> = {
  privacy: 'When you open consultation booking, Calendly provides the booking interface and processes details you choose to submit there. When enabled, inquiry forms use contact details and the information you submit to reply to your request. Verification and email delivery providers process information needed to perform those services. Ask Meet Patel about access, corrections and retention.',
  terms: 'Use this site for personal mortgage research. Check any estimate against documents from your lender, brokerage and legal adviser before acting on it.',
  disclaimer: 'The calculators use simplified assumptions and illustrative rates. Your lender determines eligibility, payment terms, fees and approval. Tax calculations cover the scenarios described on each calculator.',
  accessibility: 'This site aims to support keyboard navigation, accessible form labels, clear focus states and responsive layouts. If an issue prevents you from using any feature, contact us and describe the page or task.',
  licensing: `Meet Patel is a mortgage agent with ${business.brokerage} in Ontario. Agent licence #${business.agentLicence}. Brokerage licence #${business.brokerageLicence}.`,
  complaints: `Contact ${business.brokerage} about a complaint concerning mortgage brokering services. Ask the brokerage about its formal complaint process and keep a written record of correspondence.`,
}
export function generateStaticParams() {return legal.map(([slug])=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params
  return {title:legal.find(([id])=>id===slug)?.[1], robots:{index:false,follow:true}}
}
export default async function LegalPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params
  const entry=legal.find(([id])=>id===slug)
  if (!entry) notFound()
  return <><PageHero title={entry[1]} description="Draft for brokerage review."/><section className="section"><div className="container prose"><p>{policies[entry[0]]}</p><p><Link href="/contact">Contact Meet Patel</Link></p></div></section></>
}
