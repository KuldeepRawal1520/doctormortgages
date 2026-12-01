import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./lead-config',()=>({approvedCustomerOrigin:()=>'https://example.com'}))
import { deliverInquiry, enforceLimit, readSubmission, SubmissionError, verifySubmission } from './submission'
import { inquiryRequestSchema } from './lead-schema'

const validBody = {lead:{name:'Example Person',email:'mail@example.com',phone:'+1 416 555 0100',purpose:'Purchase',preferredTime:'',message:'',consent:true,website:''},token:'test',mode:'Callback'}
const request = (body: string, origin='https://example.com', type='application/json')=>new Request('https://example.com/api/inquiries',{method:'POST',headers:{origin,'content-type':type},body})
const result = (value: unknown)=>Response.json({result:value})
afterEach(()=>vi.unstubAllGlobals())

describe('submission safeguards',()=>{
 it('rejects invalid origin, content type, oversized bodies and unexpected fields',async()=>{
  await expect(readSubmission(request(JSON.stringify(validBody),'https://other.example'),inquiryRequestSchema)).rejects.toMatchObject({status:403})
  await expect(readSubmission(request('{}','https://example.com','text/plain'),inquiryRequestSchema)).rejects.toMatchObject({status:415})
  await expect(readSubmission(request(' '.repeat(17000)),inquiryRequestSchema)).rejects.toMatchObject({status:413})
  await expect(readSubmission(request('{'),inquiryRequestSchema)).rejects.toMatchObject({status:400})
  await expect(readSubmission(request(JSON.stringify({...validBody,extra:true})),inquiryRequestSchema)).rejects.toMatchObject({status:400})
  await expect(readSubmission(request(JSON.stringify(validBody)),inquiryRequestSchema)).resolves.toMatchObject({hostname:'example.com',data:validBody})
 })
 it('rejects requests over their durable rate limit before contacting Turnstile',async()=>{
  const fetcher=vi.fn().mockResolvedValue(result(11))
  vi.stubGlobal('fetch',fetcher)
  await expect(verifySubmission(request('{}'),'example.com','test','mortgage_inquiry')).rejects.toMatchObject({status:429})
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect(JSON.parse(fetcher.mock.calls[0][1].body)).toContain('EVAL')
 })
 it('fails closed on invalid Turnstile action or Redis errors',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(result(1)).mockResolvedValueOnce(Response.json({success:true,hostname:'example.com',action:'renewal_reminder'})))
  await expect(verifySubmission(request('{}'),'example.com','test','mortgage_inquiry')).rejects.toMatchObject({status:403})
  vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(new Response(null,{status:503})))
  await expect(enforceLimit('test',10)).rejects.toBeInstanceOf(SubmissionError)
 })
 it('prevents a second concurrent delivery and suppresses previously sent inquiries',async()=>{
  const send=vi.fn().mockResolvedValue(undefined)
  const fetcher=vi.fn()
   .mockResolvedValueOnce(result(null)).mockResolvedValueOnce(result(null))
   .mockResolvedValueOnce(result(null)).mockResolvedValueOnce(result('OK')).mockResolvedValueOnce(result('OK'))
   .mockResolvedValueOnce(result('sent'))
  vi.stubGlobal('fetch',fetcher)
  await expect(deliverInquiry('test',send)).rejects.toMatchObject({status:409})
  expect(send).not.toHaveBeenCalled()
  await deliverInquiry('test',send)
  await deliverInquiry('test',send)
  expect(send).toHaveBeenCalledTimes(1)
 })
})
