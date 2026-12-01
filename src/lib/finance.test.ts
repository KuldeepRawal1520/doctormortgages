import { describe, expect, it } from 'vitest'
import { affordability, effectiveRate, minimumDown, mortgage, purchaseLoan, transferTax } from './finance'

describe('Canadian mortgage estimates', () => {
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
