import { timingSafeEqual } from 'node:crypto'
import { remindersReady } from '@/lib/lead-config'
import { deliverDueReminders } from '@/lib/reminder-delivery'
import { reply } from '@/lib/submission'

export const maxDuration = 90
export async function GET(request: Request) {
 if (!remindersReady()) return reply(503)
 const expected=Buffer.from(`Bearer ${process.env.CRON_SECRET}`)
 const actual=Buffer.from(request.headers.get('authorization')??'')
 if (actual.length!==expected.length || !timingSafeEqual(actual,expected)) return reply(401)
 try {
  const result=await deliverDueReminders()
  return Response.json(result,{status:result.failed?502:200,headers:{'Cache-Control':'no-store'}})
 } catch {return reply(503)}
}
