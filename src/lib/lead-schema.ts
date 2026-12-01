import { z } from 'zod'
import { purposes } from '@/config/rates'

export const leadModes = ['Consultation','Callback','Preliminary inquiry'] as const
export type LeadMode = typeof leadModes[number]
export const leadSchema = z.strictObject({
 name:z.string().trim().min(2,'Enter your name.').max(100).regex(/^[^\p{Cc}]+$/u,'Enter a valid name.'),
 email:z.string().trim().max(254).pipe(z.email('Enter a valid email address.')),
 phone:z.string().trim().max(30).refine(value => !value || (/^\+?[0-9 ().-]+$/.test(value) && /^\d{10,15}$/.test(value.replace(/\D/g,''))), 'Enter a valid phone number.'),
 purpose:z.enum([...purposes,'Other']),
 preferredTime:z.string().trim().max(100),
 message:z.string().trim().max(1000),
 consent:z.boolean().refine(value=>value,'Consent is required to respond to your request.'),
 website:z.literal(''),
})

export const createLeadSchema = (mode: LeadMode) => leadSchema.refine(lead=>mode!=='Callback'||Boolean(lead.phone),{path:['phone'],message:'Enter a phone number for your callback.'})

export const inquiryRequestSchema = z.strictObject({
 lead:leadSchema,token:z.string().min(1).max(2048),mode:z.enum(leadModes),
}).refine(({lead,mode})=>mode!=='Callback'||Boolean(lead.phone),{path:['lead','phone'],message:'A callback phone number is required.'})

export type Lead = z.infer<typeof leadSchema>
