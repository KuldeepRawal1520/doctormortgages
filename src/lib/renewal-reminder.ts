export type RenewalReminderRequest = {
  name: string
  email: string
  maturityDate: string
  leadDays: 30 | 60 | 90 | 120
  consentedAt: string
}

export interface RenewalReminderScheduler {
  schedule(request: RenewalReminderRequest): Promise<{ id: string; reminderDate: string }>
}

export function reminderDate(maturityDate: string, leadDays: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(maturityDate) || ![30,60,90,120].includes(leadDays)) return undefined
  const date = new Date(`${maturityDate}T12:00:00Z`)
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== maturityDate) return undefined
  date.setUTCDate(date.getUTCDate() - leadDays)
  return date.toISOString().slice(0,10)
}
