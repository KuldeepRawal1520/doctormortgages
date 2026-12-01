import { describe, expect, it, vi } from 'vitest'
import { createLeadSchema, inquiryRequestSchema } from './lead-schema'
import { deliveryTime, reminderRequestSchema } from './reminder-schema'
import { exampleRates, rateFilterDefinitions } from '../config/rates'
import { serviceDetails } from '../config/service-details'
import { services } from '../config/content'
import { createFinancingPdf } from './financing-sheet'
import { PDFDocument } from 'pdf-lib'

vi.mock('./lead-config',()=>({approvedCustomerOrigin:()=>undefined}))
import { openReminder, sealReminder } from './reminder-delivery'

describe('prototype regressions',()=>{
 it('requires a valid callback phone at both validation boundaries',()=>{
  const lead={name:'Example Person',email:'mail@example.com',phone:'',purpose:'Purchase',preferredTime:'',message:'',consent:true,website:''}
  expect(createLeadSchema('Consultation').safeParse(lead).success).toBe(true)
  expect(createLeadSchema('Callback').safeParse(lead).success).toBe(false)
  expect(inquiryRequestSchema.safeParse({lead,token:'test',mode:'Callback'}).success).toBe(false)
  expect(inquiryRequestSchema.safeParse({lead:{...lead,phone:'+1 416 555 0100'},token:'test',mode:'Callback'}).success).toBe(true)
 })
 it('finds new provinces and terms from supplied rates',()=>{
  const filters=rateFilterDefinitions([...exampleRates,{...exampleRates[0],term:10,province:'British Columbia'}])
  expect(filters.find(filter=>filter.key==='term')?.options).toEqual(['3','5','10'])
  expect(filters.find(filter=>filter.key==='province')?.options).toEqual(['British Columbia','Ontario'])
 })
 it('requires reminder consent and rejects elapsed dates',()=>{
  const input={name:'Example Person',email:'test@example.com',maturityDate:'2027-06-01',leadDays:30,consent:true,website:'',token:'test'}
  expect(reminderRequestSchema.safeParse(input).success).toBe(true)
  expect(reminderRequestSchema.safeParse({...input,consent:false}).success).toBe(false)
  expect(reminderRequestSchema.safeParse({...input,leadDays:45}).success).toBe(false)
  const now=Date.parse('2027-01-01T00:00:00Z')
  expect(deliveryTime(input.maturityDate,30,now)).toBe(Date.parse('2027-05-02T15:00:00Z'))
  expect(deliveryTime('2027-01-15',30,now)).toBeUndefined()
  expect(deliveryTime('2027-02-31',30,now)).toBeUndefined()
 })
 it('encrypts reminder data and rejects tampering',()=>{
  const key=Buffer.alloc(32,1)
  const job={id:'test',email:'test@example.com',name:'Example Person',maturityDate:'2027-09-01',leadDays:30 as const,consentedAt:'2026-12-01',due:Date.parse('2027-08-02')}
  const sealed=sealReminder(job,key)
  expect(sealed).not.toContain(job.email)
  expect(sealReminder(job,key)).not.toBe(sealed)
  expect(openReminder(sealed,key)).toEqual(job)
  expect(()=>openReminder(sealed,Buffer.alloc(32,2))).toThrow()
 })
 it('generates a valid branded single-page PDF',async()=>{
  const bytes=await createFinancingPdf([['Purchase price','$650,000.00'],['Rate','4.50%']])
  const document=await PDFDocument.load(bytes)
  expect(document.getTitle()).toContain('Doctor Mortgages')
  expect(document.getPageCount()).toBe(1)
 })
 it('has distinct steps and FAQs for all mortgage topics',()=>{
  expect(Object.keys(serviceDetails)).toHaveLength(17)
  expect(new Set(services.map(([id])=>serviceDetails[id].steps[0])).size).toBe(17)
  expect(new Set(services.flatMap(([id])=>serviceDetails[id].faqs.map(faq=>faq.q))).size).toBe(34)
 })
})
