import 'server-only'

export function leadReady() {
  return Boolean(process.env.LEAD_COLLECTION_ENABLED === 'true' && process.env.RESEND_API_KEY && process.env.LEAD_FROM_EMAIL && process.env.LEAD_TO_EMAIL && process.env.TURNSTILE_SECRET_KEY && process.env.TURNSTILE_SITE_KEY)
}
