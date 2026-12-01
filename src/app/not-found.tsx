import Link from 'next/link'
import { PageHero } from '@/components/blocks'
import { Button } from '@/components/ui/button'
export default function NotFound() {
 return <><PageHero title="Page not found" description="Try searching for the page or return to the homepage."/><section className="section"><div className="container actions"><Button asChild><Link href="/search">Search the site</Link></Button><Button asChild variant="outline"><Link href="/">Go home</Link></Button></div></section></>
}
