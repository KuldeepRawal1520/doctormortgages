import { z } from 'zod'
import { leadSchema } from '@/lib/lead-schema'
import { leadReady } from '@/lib/lead-config'

const requestSchema = z.object({lead:leadSchema,token:z.string().min(1).max(2048),mode:z.enum(['Consultation','Callback','Preliminary inquiry'])})
const response = (status:number) => Response.json({ok:status===200},{status})
const clean = (s:string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'')

export async function POST(request: Request) {
  if (!leadReady()) return response(503)
  if (!request.headers.get('content-type')?.startsWith('application/json')) return response(415)
  const origin = request.headers.get('origin')
  if (origin !== new URL(request.url).origin) return response(403)

  try {
    const reader = request.body?.getReader()
    if (!reader) return response(400)
    const decoder = new TextDecoder()
    let body = ''
    let size = 0
    for (;;) {
      const {done,value} = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 16384) {await reader.cancel();return response(413)}
      body += decoder.decode(value,{stream:true})
    }
    body += decoder.decode()
    const payload = requestSchema.safeParse(JSON.parse(body))
    if (!payload.success) return response(400)
    const {lead,token,mode} = payload.data
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({secret:process.env.TURNSTILE_SECRET_KEY,response:token}),
      signal:AbortSignal.timeout(8000),
    })
    if (!verification.ok) return response(502)
    const decision = await verification.json()
    if (!decision.success || decision.action !== 'mortgage_inquiry' || decision.hostname !== new URL(origin).hostname) return response(403)

    const email = await fetch('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},
      body:JSON.stringify({from:process.env.LEAD_FROM_EMAIL,to:[process.env.LEAD_TO_EMAIL],reply_to:lead.email,subject:`Doctor Mortgages · ${mode}`,text:[
        `Name: ${clean(lead.name)}`,`Email: ${lead.email}`,`Phone: ${lead.phone}`,`Purpose: ${lead.purpose}`,`Preferred callback: ${clean(lead.preferredTime)}`,'Consent: given to respond to this inquiry','',clean(lead.message),
      ].join('\n')}),
      signal:AbortSignal.timeout(8000),
    })
    return response(email.ok ? 200 : 502)
  } catch (error) {
    return response(error instanceof SyntaxError ? 400 : 502)
  }
}
