export const frequencies = { Monthly: 12, 'Semi-monthly': 24, Biweekly: 26, Weekly: 52, 'Accelerated biweekly': 26, 'Accelerated weekly': 52 } as const
export type Frequency = keyof typeof frequencies
export type Compounding = 2 | 12

export function effectiveRate(rate: number, payments: number, compounding: Compounding = 2) {
  if (!Number.isFinite(rate) || rate < 0 || rate > 100 || payments <= 0) throw new Error('Enter a valid annual rate and payment frequency.')
  return Math.expm1(Math.log1p(rate / 100 / compounding) * compounding / payments)
}

function paymentFactor(rate: number, periods: number) {
  return rate === 0 ? 1 / periods : rate / -Math.expm1(-periods * Math.log1p(rate))
}

export function mortgage(amount: number, rate: number, years: number, term: number, frequency: Frequency, compounding: Compounding = 2) {
  if (!Number.isFinite(amount) || amount <= 0 || years <= 0 || years > 40 || term <= 0 || term > years) throw new Error('Enter a positive balance and a term within the amortization.')
  const periods = frequencies[frequency]
  const periodic = effectiveRate(rate, periods, compounding)
  const accelerated = frequency.startsWith('Accelerated')
  const payment = accelerated ? amount * paymentFactor(effectiveRate(rate, 12, compounding), years * 12) / (periods / 13) : amount * paymentFactor(periodic, years * periods)
  let balance = amount
  let totalInterest = 0
  const schedule = []
  for (let period = 1; period <= Math.round(term * periods) && balance > 0.005; period++) {
    const interest = periodic * balance
    const actual = Math.min(payment, balance + interest)
    const principal = actual - interest
    balance = Math.max(0, balance - principal)
    totalInterest += interest
    schedule.push({ period, payment: actual, interest, principal, balance })
  }
  return { payment, totalInterest, balance, principal: amount - balance, schedule }
}

export function minimumDown(price: number) {
  if (price >= 1500000) return price * .2
  return Math.min(price, 500000) * .05 + Math.max(0, price - 500000) * .10
}

export function purchaseLoan(price: number, down: number) {
  if (!Number.isFinite(price) || !Number.isFinite(down) || price <= 0 || down >= price || down + .005 < minimumDown(price)) throw new Error('Enter a down payment of at least the Canadian minimum and below the purchase price.')
  const base = price - down
  const ltv = base / price
  const premium = base * (ltv > .9 ? .04 : ltv > .85 ? .031 : ltv > .8 ? .028 : 0)
  return { loan: base + premium, premium, ontarioPremiumTax: premium * .08 }
}

export function affordability({income, down, debts, taxes, heating, condo, rate, years}: Record<'income'|'down'|'debts'|'taxes'|'heating'|'condo'|'rate'|'years',number>) {
  const monthlyIncome = income / 12
  const housing = taxes / 12 + heating + .5 * condo
  const qualifying = Math.max(5.25, rate + 2)
  const budget = Math.max(0, Math.min(monthlyIncome * .39 - housing, monthlyIncome * .44 - housing - debts))
  const limit = budget / paymentFactor(effectiveRate(qualifying, 12), years * 12)
  let low = down
  let high = limit + down
  for (let iteration = 0; iteration < 55; iteration++) {
    const price = (low + high) / 2
    if (price > down && down >= minimumDown(price) && purchaseLoan(price, down).loan <= limit) low = price
    else high = price
  }
  const financed = low - down > .01 ? purchaseLoan(low, down) : {loan:0, ontarioPremiumTax:0}
  const qualifyingPayment = financed.loan * paymentFactor(effectiveRate(qualifying, 12), years * 12)
  return { price: low, loan: financed.loan, payment: financed.loan * paymentFactor(effectiveRate(rate, 12), years * 12), qualifying, gds: (qualifyingPayment + housing) / monthlyIncome * 100, tds: (qualifyingPayment + housing + debts) / monthlyIncome * 100, cash: down + low * .02 + financed.ontarioPremiumTax }
}

const baseBrackets = [[55000,.005],[250000,.01],[400000,.015],[2000000,.02]] as const
const ontarioBrackets = [...baseBrackets,[Infinity,.025]] as const
const torontoBrackets = [...baseBrackets,[3000000,.025]] as const
export const taxEffectiveDates = { Ontario: '2017-01-01', Toronto: '2024-01-01' } as const

function marginalTax(price: number, brackets: readonly (readonly [number, number])[]) {
  let lower = 0
  let tax = 0
  for (const [upper, rate] of brackets) {
    tax += Math.max(0, Math.min(price, upper) - lower) * rate
    lower = upper
  }
  return tax
}

export function transferTax(price: number, province: string, municipality: string, firstTime: boolean) {
  if (province !== 'Ontario' || !['Toronto', 'Other Ontario'].includes(municipality)) throw new Error('Tax estimates currently cover Ontario and Toronto only.')
  if (!Number.isFinite(price) || price <= 0) throw new Error('Enter a positive purchase price.')
  if (municipality === 'Toronto' && price > 3000000) throw new Error('Toronto purchases above $3 million require a date-specific estimate. Confirm the tax with your lawyer.')
  const provincial = marginalTax(price, ontarioBrackets)
  const municipal = municipality === 'Toronto' ? marginalTax(price, torontoBrackets) : 0
  const rebate = firstTime ? Math.min(provincial, 4000) + Math.min(municipal, 4475) : 0
  return {provincial, municipal, rebate, net: provincial + municipal - rebate}
}

export const cad = new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD', maximumFractionDigits:2})
