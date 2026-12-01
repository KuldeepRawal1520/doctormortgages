import { createHmac } from 'node:crypto'
import { z } from 'zod'
import { approvedCustomerOrigin } from './lead-config'

export class SubmissionError extends Error {
 constructor(readonly status: number) {super('Request unavailable')}
}

export function reply(status: number, retryAfter?: number) {
 return Response.json({ok:status>=200&&status<300},{status,headers:{'Cache-Control':'no-store',...(retryAfter?{'Retry-After':String(retryAfter)}:{})}})
}

export function fingerprint(value: string) {
 return createHmac('sha256',process.env.SUBMISSION_SECRET ?? '').update(value).digest('hex')
}

export async function redis<T>(...command: (string|number)[]): Promise<T> {
 const response = await fetch(process.env.UPSTASH_REDIS_REST_URL!,{
  method:'POST',headers:{Authorization:`Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,'Content-Type':'application/json'},
  body:JSON.stringify(command),cache:'no-store',signal:AbortSignal.timeout(5000),
 })
 if (!response.ok) throw new SubmissionError(503)
 const data = await response.json() as {result?:T,error?:string}
 if (data.error || data.result === undefined) throw new SubmissionError(503)
 return data.result
}

const throttle = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]); end; return n"
export async function enforceLimit(bucket: string, limit: number) {
 if (await redis<number>('EVAL',throttle,1,`dm:limit:${fingerprint(bucket)}`,900)>limit) throw new SubmissionError(429)
}

export async function readSubmission<T>(request: Request, schema: z.ZodType<T>) {
 const origin = request.headers.get('origin')
 if (origin !== approvedCustomerOrigin() || origin !== new URL(request.url).origin) throw new SubmissionError(403)
 if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') throw new SubmissionError(415)
 if (Number(request.headers.get('content-length')) > 16384) throw new SubmissionError(413)
 const reader = request.body?.getReader()
 if (!reader) throw new SubmissionError(400)
 const decoder = new TextDecoder('utf-8',{fatal:true})
 let body = ''
 let size = 0
 try {
  for (;;) {
   const {done,value} = await reader.read()
   if (done) break
   size += value.byteLength
   if (size > 16384) {await reader.cancel();throw new SubmissionError(413)}
   body += decoder.decode(value,{stream:true})
  }
  body += decoder.decode()
  const parsed = schema.safeParse(JSON.parse(body))
  if (parsed.success) return {data:parsed.data,hostname:new URL(origin).hostname}
 } catch (error) {
  if (error instanceof SubmissionError) throw error
 }
 throw new SubmissionError(400)
}

export async function verifySubmission(request: Request, hostname: string, token: string, action: string) {
 const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
 await enforceLimit(`ip:${ip}`,10)
 const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({secret:process.env.TURNSTILE_SECRET_KEY,response:token}), signal:AbortSignal.timeout(5000),
 })
 if (!check.ok) throw new SubmissionError(503)
 const decision = await check.json()
 if (decision.success !== true || decision.action !== action || decision.hostname !== hostname) throw new SubmissionError(403)
}

const finishReservation = "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('SET',KEYS[1],'sent','EX',86400); end; return 0"
export async function deliverInquiry(id: string, send: () => Promise<void>) {
 const key = `dm:inquiry:${id}`
 if (await redis<string|null>('GET',key)==='sent') return
 const claim = crypto.randomUUID()
 if (await redis<string|null>('SET',key,claim,'NX','EX',45)!=='OK') throw new SubmissionError(409)
 await send()
 await redis('EVAL',finishReservation,1,key,claim)
}

export async function sendMail(id: string, payload: {to:string[],subject:string,text:string,reply_to?:string}) {
 const response = await fetch('https://api.resend.com/emails',{
  method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':id},
  body:JSON.stringify({...payload,from:process.env.LEAD_FROM_EMAIL}),signal:AbortSignal.timeout(5000),
 })
 if (!response.ok) throw new SubmissionError(502)
}

export function submissionFailure(error: unknown) {
 const status = error instanceof SubmissionError ? error.status : 503
 return reply(status,status===429 ? 900 : status===409 ? 45 : undefined)
}
