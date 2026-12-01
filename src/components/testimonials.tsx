export type ApprovedTestimonial = {
 id: string
 author: string
 quote: string
 rating?: 1 | 2 | 3 | 4 | 5
 source: string
 date: string
 url?: string
}

// Add entries only with the customer's permission and brokerage approval.
export const approvedTestimonials: readonly ApprovedTestimonial[] = []

export function Testimonials({reviews}: {reviews: readonly ApprovedTestimonial[]}) {
 if (!reviews.length) return <p>Client stories will appear here once approved for publication.</p>
 return <div className="grid gap-top">{reviews.map(review=><figure className="panel" key={review.id}>
  {review.rating&&<p aria-label={`Rated ${review.rating} out of 5`}>{review.rating}/5</p>}
  <blockquote>{review.quote}</blockquote>
  <figcaption className="gap-top">{review.author} · {review.url?.startsWith('https://') ? <a className="text-link" href={review.url}>{review.source}</a> : review.source} · <time dateTime={review.date}>{review.date}</time></figcaption>
 </figure>)}</div>
}
