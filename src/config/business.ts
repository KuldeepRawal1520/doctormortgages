export const business = {
  name: 'Doctor Mortgages',
  owner: 'Meet Patel',
  role: 'Mortgage Agent',
  brokerage: 'Fides Mortgages Inc.',
  agentLicence: 'M24002693',
  brokerageLicence: '13727',
  province: 'Ontario',
  phone: '647-512-3239',
  telephone: '+16475123239',
  email: 'meet@fidesmortgages.ca',
  alternateEmail: 'doctormortgageca@gmail.com',
  address: 'Suite 302, 2225 Markham Road, Toronto, ON M1B 2W4',
  calendly: 'https://calendly.com/doctormortgages/30min',
  linkedin: 'https://www.linkedin.com/in/meet-patel-a5272b20b/',
  instagram: 'https://www.instagram.com/doctormortgages/',
  youtube: 'https://www.youtube.com/@DoctorMortgages',
  locale: 'en-CA',
} as const

export function approvedHttpsUrl(value?: string) {
  try {
    const url = new URL(value ?? '')
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined
  } catch {
    return undefined
  }
}
