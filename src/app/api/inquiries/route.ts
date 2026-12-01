import { inquiryRequestSchema } from '@/lib/lead-schema'
import { leadReady } from '@/lib/lead-config'
import { deliverInquiry, enforceLimit, fingerprint, readSubmission, reply, sendMail, submissionFailure, verifySubmission } from '@/lib/submission'

const clean = (value:string) => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'')

export async function POST(request: Request) {
 if (!leadReady()) return reply(503)
 try {
  const {data:{lead,token,mode},hostname}=await readSubmission(request,inquiryRequestSchema)
  await verifySubmission(request,hostname,token,'mortgage_inquiry')
  const sender = lead.email.toLowerCase()
  await enforceLimit(`inquiry-email:${sender}`,4)
  const mail = {
   to:[process.env.LEAD_TO_EMAIL!],reply_to:sender,subject:`Doctor Mortgages · ${mode}`,
   text:[`Name: ${clean(lead.name)}`,`Email: ${sender}`,`Phone: ${lead.phone}`,`Purpose: ${lead.purpose}`,
    `Preferred callback: ${clean(lead.preferredTime)}`,'Consent: given to respond to this inquiry','',clean(lead.message)].join('\n'),
  }
  const id = fingerprint(JSON.stringify(mail))
  await deliverInquiry(id,()=>sendMail(`inquiry/${id}`,mail))
  return reply(200)
 } catch (error) {return submissionFailure(error)}
}
