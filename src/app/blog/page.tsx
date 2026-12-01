import Image from 'next/image'
import Link from 'next/link'
import { PageHero } from '@/components/blocks'
import { BlogList } from '@/components/blog-list'
import { posts } from '@/config/blog'
export const metadata = {title:'Mortgage blog'}
export default function BlogPage() {
 const featured=posts[0]
 return <><PageHero title="Mortgage blog" description="Practical questions and planning ideas for your next mortgage decision."/><section className="section tint"><div className="container split"><div className="article-image"><Image alt="Bright residential interior" fill src="/images/home-interior.jpg" sizes="(max-width: 620px) 100vw, 50vw"/></div><div><h2>{featured.title}</h2><p>{featured.description}</p><Link className="text-link gap-top" href={`/blog/${featured.slug}`}>Read the featured article</Link></div></div></section><section className="section"><div className="container"><BlogList/></div></section></>
}
