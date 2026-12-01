import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Card, PageHero } from '@/components/blocks'
import { posts } from '@/config/blog'
import { business } from '@/config/business'
import { siteUrl } from '@/lib/site'
export function generateStaticParams() {return posts.map(({slug})=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const post=posts.find(item=>item.slug===slug)
 return {title:post?.title,description:post?.description,alternates:siteUrl?{canonical:`/blog/${slug}`}:undefined,openGraph:{type:'article' as const,images:siteUrl?['/images/home-interior.jpg']:undefined,publishedTime:post?.date}}
}
export default async function BlogArticle({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params
 const post=posts.find(item=>item.slug===slug)
 if(!post) notFound()
 return <><PageHero title={post.title} description={post.description} parent={{title:'Blog',href:'/blog'}}/><section className="section"><article className="container prose"><p>{business.name} editorial · <time dateTime={post.date}>{post.date}</time></p><div className="article-image gap-top"><Image alt="Contemporary residential interior" src="/images/home-interior.jpg" fill sizes="(max-width: 800px) 100vw, 800px"/></div><h2>What to review</h2><p>{post.body}</p><p><Link href={`/education/${post.guide}`}>Read the related mortgage guide</Link></p></article></section><section className="section tint"><div className="container"><div className="section-head"><h2>Related articles</h2></div><div className="grid">{posts.filter(item=>item!==post).map(item=><Card key={item.slug} href={`/blog/${item.slug}`} title={item.title} description={item.description}/>)}</div></div></section></>
}
