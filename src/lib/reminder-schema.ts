import { z } from 'zod'
import { reminderDate } from './renewal-reminder'

export const reminderIntervals = [30,60,90,120] as const
export const reminderRequestSchema = z.strictObject({
 name:z.string().trim().min(2).max(100).regex(/^[^\p{Cc}]+$/u),
 email:z.string().trim().max(254).pipe(z.email()),
 maturityDate:z.iso.date(),
 leadDays:z.literal(reminderIntervals),
 consent:z.literal(true),
 token:z.string().min(1).max(2048),
 website:z.literal(''),
})
export const confirmationSchema = z.strictObject({token:z.string().regex(/^[a-f0-9]{64}$/)})
export function deliveryTime(maturity: string, leadDays: number, now: number) {
 const date = reminderDate(maturity,leadDays)
 const time = date ? Date.parse(`${date}T15:00:00Z`) : NaN
 if (!Number.isFinite(time) || time <= now || time > now + 366 * 10 * 86400000) return
 return time
}
