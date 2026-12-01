import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { deliveryTime } from './reminder-schema'
import type { RenewalReminderRequest, RenewalReminderScheduler } from './renewal-reminder'
import { fingerprint, redis, sendMail, SubmissionError } from './submission'
import { approvedCustomerOrigin } from './lead-config'

const queue = 'dm:renewal:due'
const jobKey = (id: string) => `dm:renewal:job:${id}`
const pendingKey = (token: string) => `dm:renewal:confirm:${fingerprint(token)}`
const day = 86400000

type Job = RenewalReminderRequest & {id:string,due:number}
export function sealReminder(job: Job, key: Buffer) {
 const iv=randomBytes(12)
 const cipher=createCipheriv('aes-256-gcm',key,iv)
 const ciphertext=Buffer.concat([cipher.update(JSON.stringify(job),'utf8'),cipher.final()])
 return Buffer.concat([iv,cipher.getAuthTag(),ciphertext]).toString('base64url')
}
export function openReminder(value: string, key: Buffer): Job {
 const buffer=Buffer.from(value,'base64url')
 const decipher=createDecipheriv('aes-256-gcm',key,buffer.subarray(0,12))
 decipher.setAuthTag(buffer.subarray(12,28))
 return JSON.parse(Buffer.concat([decipher.update(buffer.subarray(28)),decipher.final()]).toString('utf8'))
}
const encryptionKey = () => Buffer.from(process.env.RENEWAL_ENCRYPTION_KEY!,'hex')
const reserveSignup = "local token=redis.call('GET',KEYS[1]); if token then return token end; redis.call('SET',KEYS[1],ARGV[1],'EX',86400); redis.call('SET',KEYS[2],ARGV[2],'EX',86400); return ARGV[1]"

export const redisReminderScheduler: RenewalReminderScheduler = {
 async schedule(request) {
  const due=deliveryTime(request.maturityDate,request.leadDays,Date.now())
  if (!due) throw new SubmissionError(400)
  const id=fingerprint(JSON.stringify([request.email,request.maturityDate,request.leadDays]))
  if (await redis<string|null>('GET',jobKey(id))) return {id,reminderDate:new Date(due).toISOString().slice(0,10)}
  const proposedToken=randomBytes(32).toString('hex')
  const reservation=`dm:renewal:signup:${id}`
  const token=await redis<string>('EVAL',reserveSignup,2,reservation,pendingKey(proposedToken),proposedToken,sealReminder({...request,due,id},encryptionKey()))
  await sendMail(`renewal-confirm/${id}/${token}`,{
   to:[request.email],subject:'Confirm your Doctor Mortgages renewal reminder',
   text:`Confirm your one-time mortgage renewal reminder within 24 hours:\n${approvedCustomerOrigin()}/tools/renewal-reminder/confirm#${token}\n\nIf you did not request this, you can ignore this message.`,
  })
  return {id,reminderDate:new Date(due).toISOString().slice(0,10)}
 },
}

const confirm = "if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end; if redis.call('SET',KEYS[2],ARGV[1],'EXAT',ARGV[4],'NX') then redis.call('ZADD',KEYS[3],ARGV[3],ARGV[2]); end; redis.call('DEL',KEYS[1]); return 1"
export async function confirmReminder(token: string) {
 const pending=pendingKey(token)
 const encrypted=await redis<string|null>('GET',pending)
 if (!encrypted) return false
 const job=openReminder(encrypted,encryptionKey())
 if (job.due<=Date.now()) return false
 return await redis<number>('EVAL',confirm,3,pending,jobKey(job.id),queue,encrypted,job.id,job.due,Math.ceil((job.due+day)/1000))===1
}

const claim = "local ids=redis.call('ZRANGEBYSCORE',KEYS[1],'-inf',ARGV[1],'LIMIT',0,ARGV[2]); for _,id in ipairs(ids) do redis.call('ZADD',KEYS[1],ARGV[3],id); end; return ids"
const cleanup = "redis.call('ZREM',KEYS[1],ARGV[1]); return redis.call('DEL',KEYS[2])"
export async function deliverDueReminders(now = Date.now()) {
 const due=await redis<string[]>('EVAL',claim,1,queue,now,10,now+3600000)
 let delivered=0
 let failed=0
 for (const id of due) {
  try {
   const encrypted=await redis<string|null>('GET',jobKey(id))
   if (!encrypted) {await redis('ZREM',queue,id);continue}
   const job=openReminder(encrypted,encryptionKey())
   if (job.due+day<=now) {await redis('EVAL',cleanup,2,queue,jobKey(id),id);continue}
   await sendMail(`renewal/${id}`,{
    to:[job.email],subject:'Your mortgage renewal reminder',
    text:`Hello ${job.name},\n\nYou requested a one-time reminder ${job.leadDays} days before your mortgage maturity date of ${job.maturityDate}. It may be a good time to review your balance, remaining amortization and options.\n\nDoctor Mortgages`,
   })
   await redis('EVAL',cleanup,2,queue,jobKey(id),id)
   delivered++
  } catch {failed++}
 }
 return {delivered,failed}
}
