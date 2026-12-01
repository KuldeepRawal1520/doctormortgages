import { z } from 'zod'
import { purposes } from '@/config/rates'

export function createLeadSchema() {
  return z.object({
    name:z.string().trim().min(2,'Enter your name.').max(100),
    email:z.email('Enter a valid email address.').max(254).trim(),
    phone:z.string().trim().max(30).refine(value => !value || (/^[+0-9 ().-]+$/.test(value) && value.replace(/\D/g,'').length >= 10), 'Enter a valid phone number.'),
    purpose:z.enum([...purposes,'Other']),
    preferredTime:z.string().trim().max(100),
    message:z.string().trim().max(1000),
    consent:z.boolean().refine(value=>value,'Consent is required to respond to your request.'),
    website:z.literal(''),
  })
}
export const leadSchema = createLeadSchema()
export type Lead = z.infer<typeof leadSchema>
