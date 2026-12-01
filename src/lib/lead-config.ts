import 'server-only'
import { approvedHttpsUrl } from '@/config/business'

export function approvedCustomerOrigin() {
 const url = approvedHttpsUrl(process.env.CUSTOMER_DATA_ORIGIN)
 if (process.env.VERCEL_ENV !== 'preview' && process.env.CUSTOMER_DATA_APPROVED === 'true' && url) return new URL(url).origin
}

function sharedReady() {
 return Boolean(approvedCustomerOrigin() && process.env.RESEND_API_KEY && process.env.LEAD_FROM_EMAIL &&
  process.env.TURNSTILE_SECRET_KEY && process.env.TURNSTILE_SITE_KEY && approvedHttpsUrl(process.env.UPSTASH_REDIS_REST_URL) &&
  process.env.UPSTASH_REDIS_REST_TOKEN && (process.env.SUBMISSION_SECRET?.length ?? 0) >= 32)
}

export function leadReady() {
 return sharedReady() && process.env.LEAD_COLLECTION_ENABLED === 'true' && Boolean(process.env.LEAD_TO_EMAIL)
}

export function remindersReady() {
 return sharedReady() && process.env.RENEWAL_REMINDERS_ENABLED === 'true' && (process.env.CRON_SECRET?.length ?? 0) >= 32 &&
  /^[a-f0-9]{64}$/i.test(process.env.RENEWAL_ENCRYPTION_KEY ?? '')
}
