import { describe, expect, it } from 'vitest'
import { affordability, effectiveRate, minimumDown, mortgage, prepaymentComparison, purchaseLoan, transferTax } from './finance'

describe('prepayment scenarios', () => {
 it('matches the baseline when extras are zero', () => {
  const result=prepaymentComparison(400000,4.5,25,0,0)
  expect(result.monthsSaved).toBe(0)
  expect(result.interestSaved).toBe(0)
 })
 it('reduces payoff time and interest, and caps the last payment', () => {
  const result=prepaymentComparison(400000,4.5,25,150,1000)
  expect(result.monthsSaved).toBeGreaterThan(0)
  expect(result.interestSaved).toBeGreaterThan(0)
  expect(result.accelerated.balance).toBe(0)
  const short=prepaymentComparison(1000,0,1,2000,0)
  expect(short.accelerated.schedule).toHaveLength(1)
  expect(short.accelerated.schedule[0].payment).toBe(1000)
 })
 it('applies the annual lump sum at year end and requires non-negative extras', () => {
  const result=prepaymentComparison(24000,0,2,0,1200)
  expect(result.accelerated.schedule[10].payment).toBe(1000)
  expect(result.accelerated.schedule[11].payment).toBe(2200)
  expect(()=>prepaymentComparison(24000,0,2,-1,0)).toThrow()
 })
})

describe('Canadian mortgage estimates', () => {
  it('explains missing down payment and an exhausted debt-service budget', () => {
    const inputs={income:120000,down:0,debts:100,taxes:4000,heating:130,condo:0,rate:4,years:25}
    expect(()=>affordability(inputs)).toThrow(/down payment/)
    expect(()=>affordability({...inputs,down:50000,debts:10000})).toThrow(/no qualifying mortgage/)
    expect(()=>affordability({...inputs,down:50000,years:NaN})).toThrow(/amortization/)
  })
  it('guards valid calendar periods and pays the exact final balance', () => {
    expect(()=>mortgage(480000,4.5,1.1,1.1,'Monthly')).toThrow(/whole years/)
    const result=mortgage(480000,4.5,25,25,'Monthly')
    expect(result.balance).toBe(0)
    expect(result.schedule.at(-1)?.balance).toBe(0)
  })
  it('supports eligible CMHC Home Start and cent-accurate insurance thresholds', () => {
    expect(purchaseLoan(500000,25000,30,true).premium).toBe(19950)
    expect(()=>purchaseLoan(500000,25000,30,false)).toThrow(/eligible first-time buyer/)
    expect(()=>purchaseLoan(500000,25000,31,true)).toThrow(/cannot exceed 30/)
    expect(purchaseLoan(500000,100000,30).premium).toBe(0)
    expect(purchaseLoan(500000,50000).premium).toBe(13950)
    expect(()=>purchaseLoan(1500000,299999.99)).toThrow(/Canadian minimum/)
    const result=affordability({income:120000,down:35000,debts:200,taxes:4000,heating:130,condo:0,rate:4,years:30,homeStartEligible:true})
    expect(result.loan).toBeGreaterThan(result.price-35000)
  })
  it('applies marginal Toronto brackets above $3 million', () => {
    const before=transferTax(3000000,'Ontario','Toronto',false)
    const after=transferTax(4000000,'Ontario','Toronto',false)
    expect(after.municipal-before.municipal).toBe(44000)
    expect(after.provincial-before.provincial).toBe(25000)
  })
  it('amortizes a zero-rate loan', () => {
    const result = mortgage(300000, 0, 25, 5, 'Monthly')
    expect(result.payment).toBeCloseTo(1000, 9)
    expect(result.balance).toBeCloseTo(240000, 9)
    expect(result.totalInterest).toBe(0)
  })
  it('reconciles the payment schedule', () => {
    const result = mortgage(500000, 5, 25, 5, 'Monthly')
    expect(result.payment).toBeCloseTo(2908.02, 2)
    expect(result.schedule).toHaveLength(60)
    expect(result.principal + result.totalInterest).toBeCloseTo(result.payment * 60, 6)
  })
  it('defaults to semi-annual compounding and allows monthly', () => {
    expect(effectiveRate(5, 12, 2)).toBeLessThan(effectiveRate(5, 12, 12))
    expect(() => effectiveRate(-1, 12)).toThrow()
  })
  it('handles large balances and accelerated payments', () => {
    const normal = mortgage(5000000, 5, 30, 5, 'Biweekly')
    const accelerated = mortgage(5000000, 5, 30, 5, 'Accelerated biweekly')
    expect(accelerated.balance).toBeLessThan(normal.balance)
  })
  it('uses tiered down payment and premiums', () => {
    expect(minimumDown(500000)).toBe(25000)
    expect(minimumDown(800000)).toBe(55000)
    expect(minimumDown(1500000)).toBe(300000)
    expect(purchaseLoan(500000, 25000).premium).toBe(19000)
    expect(() => purchaseLoan(800000, 50000)).toThrow()
  })
  it('caps purchasing power using debt service', () => {
    const r = affordability({income:120000,down:70000,debts:200,taxes:4000,heating:130,condo:0,rate:4,years:25})
    expect(r.qualifying).toBe(6)
    expect(r.gds).toBeCloseTo(39, 5)
    expect(r.price).toBeGreaterThan(r.loan)
  })
  it('calculates Toronto and Ontario rebates and rejects unsupported locations', () => {
    expect(transferTax(500000,'Ontario','Toronto',true)).toEqual({provincial:6475,municipal:6475,rebate:8475,net:4475})
    expect(() => transferTax(500000,'Alberta','Other Ontario',false)).toThrow()
  })
})
