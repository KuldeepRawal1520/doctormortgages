export const frequencies = { Monthly: 12, 'Semi-monthly': 24, Biweekly: 26, Weekly: 52, 'Accelerated biweekly': 26, 'Accelerated weekly': 52 } as const
export type Frequency = keyof typeof frequencies
export type Compounding = 2 | 12
const cents = (value: number) => Math.round(value * 100)
const finiteNonnegative = (value: number) => Number.isFinite(value) && value >= 0

export function effectiveRate(rate: number, payments: number, compounding: Compounding = 2) {
  if (!finiteNonnegative(rate) || rate > 100 || !Number.isInteger(payments) || payments <= 0 || ![2,12].includes(compounding)) throw new Error('Enter a valid annual rate and payment frequency.')
  return Math.expm1(Math.log1p(rate / 100 / compounding) * compounding / payments)
}

function paymentFactor(rate: number, periods: number) {
  return rate === 0 ? 1 / periods : rate / -Math.expm1(-periods * Math.log1p(rate))
}

export function mortgage(amount: number, rate: number, years: number, term: number, frequency: Frequency, compounding: Compounding = 2, extras = {perPayment:0,annually:0}) {
  if (!Number.isFinite(amount) || amount < .01 || !Number.isInteger(years) || years < 1 || years > 40 || !Number.isInteger(term) || term < 1 || term > years) throw new Error('Enter a positive balance and a term in whole years within the amortization.')
  if (![extras.perPayment,extras.annually].every(finiteNonnegative)) throw new Error('Enter non-negative extra payments.')
  const periods = frequencies[frequency]
  const periodic = effectiveRate(rate, periods, compounding)
  const accelerated = frequency.startsWith('Accelerated')
  const payment = accelerated ? amount * paymentFactor(effectiveRate(rate, 12, compounding), years * 12) / (periods / 13) : amount * paymentFactor(periodic, years * periods)
  let balance = amount
  let totalInterest = 0
  const schedule = []
  for (let period = 1; period <= term * periods && balance > 0; period++) {
    const interest = periodic * balance
    const scheduled = payment + extras.perPayment + (period % periods === 0 ? extras.annually : 0)
    const actual = balance + interest - scheduled < .0000001 ? balance + interest : scheduled
    const principal = Math.min(balance, actual - interest)
    balance -= principal
    totalInterest += interest
    schedule.push({ period, payment: actual, interest, principal, balance })
  }
  return { payment, totalInterest, balance, principal: amount - balance, schedule }
}

export function minimumDown(price: number) {
  const minimum = price >= 1500000 ? price * .2 : Math.min(price, 500000) * .05 + Math.max(0, price - 500000) * .10
  return Math.ceil(minimum * 100 - 1e-7) / 100
}

export function purchaseLoan(price: number, down: number, years = 25, homeStartEligible = false) {
  const priceCents = cents(price)
  const downCents = cents(down)
  if (!Number.isFinite(price) || !finiteNonnegative(down) || priceCents < 1 || downCents >= priceCents || downCents < cents(minimumDown(priceCents / 100))) throw new Error('Enter a down payment of at least the Canadian minimum and below the purchase price.')
  if (!Number.isInteger(years) || years < 1 || years > 40) throw new Error('Enter an amortization in whole years from 1 to 40.')
  const baseCents = priceCents - downCents
  const ratio = baseCents * 100
  const basePremium = ratio > priceCents * 90 ? .04 : ratio > priceCents * 85 ? .031 : ratio > priceCents * 80 ? .028 : 0
  if (basePremium && years > 25 && (!homeStartEligible || years > 30)) throw new Error('An insured amortization above 25 years requires an eligible first-time buyer or newly built home and cannot exceed 30 years.')
  const premiumCents = Math.round(baseCents * (basePremium + (basePremium && years > 25 ? .002 : 0)))
  return { loan: (baseCents + premiumCents) / 100, premium: premiumCents / 100, ontarioPremiumTax: Math.round(premiumCents * .08) / 100 }
}

type AffordabilityInputs = Record<'income'|'down'|'debts'|'taxes'|'heating'|'condo'|'rate'|'years',number> & {homeStartEligible?: boolean, compounding?: Compounding}

export function affordability({income, down, debts, taxes, heating, condo, rate, years, homeStartEligible = false, compounding = 2}: AffordabilityInputs) {
  if (![income,down,debts,taxes,heating,condo].every(finiteNonnegative) || income <= 0 || !Number.isInteger(years) || years < 1 || years > 40) throw new Error('Enter a positive income, non-negative costs and an amortization from 1 to 40 whole years.')
  const actualRate = effectiveRate(rate, 12, compounding)
  const monthlyIncome = income / 12
  const housing = taxes / 12 + heating + .5 * condo
  const qualifying = Math.max(5.25, rate + 2)
  const budget = Math.min(monthlyIncome * .39 - housing, monthlyIncome * .44 - housing - debts)
  if (down <= 0) throw new Error('Enter available down payment funds to estimate a financed purchase.')
  if (budget <= 0) throw new Error('Housing costs and existing debts leave no qualifying mortgage payment in this scenario.')
  const qualifyingFactor = paymentFactor(effectiveRate(qualifying, 12, compounding), years * 12)
  const limit = budget / qualifyingFactor
  const downCents = cents(down)
  let low = downCents
  let high = Math.floor((limit + downCents / 100) * 100)
  while (low < high) {
    const candidate = Math.ceil((low + high) / 2)
    const price = candidate / 100
    const covered = downCents >= cents(minimumDown(price))
    const insurable = (years <= 25 || homeStartEligible && years <= 30) || downCents * 5 >= candidate
    if (covered && insurable && purchaseLoan(price, downCents / 100, years, homeStartEligible).loan <= limit) low = candidate
    else high = candidate - 1
  }
  if (low <= downCents) throw new Error('These inputs do not support a financed purchase. Review the down payment and monthly obligations.')
  const price = low / 100
  const financed = purchaseLoan(price, downCents / 100, years, homeStartEligible)
  const qualifyingPayment = financed.loan * qualifyingFactor
  return { price, loan: financed.loan, payment: financed.loan * paymentFactor(actualRate, years * 12), qualifying, gds: (qualifyingPayment + housing) / monthlyIncome * 100, tds: (qualifyingPayment + housing + debts) / monthlyIncome * 100, cash: downCents / 100 + price * .02 + financed.ontarioPremiumTax }
}

export function prepaymentComparison(balance: number, rate: number, years: number, monthly: number, annual: number) {
  const regular = mortgage(balance,rate,years,years,'Monthly')
  const accelerated = mortgage(balance,rate,years,years,'Monthly',2,{perPayment:monthly,annually:annual})
  return {regular,accelerated,monthsSaved:regular.schedule.length-accelerated.schedule.length,interestSaved:Math.max(0,regular.totalInterest-accelerated.totalInterest)}
}

const baseBrackets = [[55000,.005],[250000,.01],[400000,.015],[2000000,.02]] as const
const ontarioBrackets = [...baseBrackets,[Infinity,.025]] as const
const torontoBrackets = [...baseBrackets,[3000000,.025],[4000000,.044],[5000000,.0545],[10000000,.065],[20000000,.0755],[Infinity,.086]] as const
export const ontarioElectronicRegistration = {fee:86.42,effective:'2026-11-02'} as const
export const torontoTransferAdministrationFee = 115.89
export const taxEffectiveDates = { Ontario: '2017-01-01', Toronto: '2026-04-01' } as const

function marginalTax(price: number, brackets: readonly (readonly [number, number])[]) {
  let lower = 0
  let tax = 0
  for (const [upper, rate] of brackets) {
    tax += Math.max(0, Math.min(price, upper) - lower) * rate
    lower = upper
  }
  return cents(tax) / 100
}

export function transferTax(price: number, province: string, municipality: string, firstTime: boolean) {
  if (province !== 'Ontario' || !['Toronto', 'Other Ontario'].includes(municipality)) throw new Error('Tax estimates currently cover Ontario and Toronto only.')
  if (!Number.isFinite(price) || price <= 0) throw new Error('Enter a positive purchase price.')
  const provincial = marginalTax(price, ontarioBrackets)
  const municipal = municipality === 'Toronto' ? marginalTax(price, torontoBrackets) : 0
  const rebate = firstTime ? Math.min(provincial, 4000) + Math.min(municipal, 4475) : 0
  return {provincial, municipal, rebate, net: (cents(provincial) + cents(municipal) - cents(rebate)) / 100}
}

export const cad = new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD', maximumFractionDigits:2})
