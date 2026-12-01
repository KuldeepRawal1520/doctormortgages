import { remindersReady } from '@/lib/lead-config'
import { confirmationSchema } from '@/lib/reminder-schema'
import { confirmReminder } from '@/lib/reminder-delivery'
import { readSubmission, reply, submissionFailure } from '@/lib/submission'

export async function POST(request: Request) {
 if (!remindersReady()) return reply(503)
 try {
  const {data}=await readSubmission(request,confirmationSchema)
  return reply(await confirmReminder(data.token)?200:410)
 } catch (error) {return submissionFailure(error)}
}
