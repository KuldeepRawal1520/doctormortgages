import { remindersReady } from '@/lib/lead-config'
import { deliveryTime, reminderRequestSchema } from '@/lib/reminder-schema'
import { redisReminderScheduler } from '@/lib/reminder-delivery'
import { enforceLimit, readSubmission, reply, submissionFailure, verifySubmission } from '@/lib/submission'

export async function POST(request: Request) {
 if (!remindersReady()) return reply(503)
 try {
  const {data,hostname}=await readSubmission(request,reminderRequestSchema)
  if (!deliveryTime(data.maturityDate,data.leadDays,Date.now())) return reply(400)
  await verifySubmission(request,hostname,data.token,'renewal_reminder')
  const email=data.email.toLowerCase()
  await enforceLimit(`reminder-email:${email}`,2)
  await redisReminderScheduler.schedule({name:data.name,email,maturityDate:data.maturityDate,leadDays:data.leadDays,consentedAt:new Date().toISOString()})
  return reply(202)
 } catch (error) {return submissionFailure(error)}
}
