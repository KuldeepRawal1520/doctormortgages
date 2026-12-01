import { test, expect } from '@playwright/test'

test('navigation, site search and deep links work', async ({page})=>{
 await page.goto('/')
 await page.getByRole('button',{name:'Mortgages',exact:true}).click()
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Mortgage renewal',exact:true}).click()
 await expect(page.getByRole('heading',{level:1})).toHaveText('Mortgage renewal')
 await page.getByRole('link',{name:'Search',exact:true}).filter({visible:true}).click()
 await page.getByRole('searchbox').fill('closing costs')
 await expect(page.getByRole('link',{name:'Closing costs',exact:true}).first()).toBeVisible()
})

test('payments update and invalid inputs suppress the estimate', async ({page})=>{
 await page.goto('/tools/mortgage-payment-calculator')
 await expect(page.getByText('$2,878.06',{exact:true})).toBeVisible()
 await page.getByLabel('Interest rate (%)').fill('0')
 await expect(page.getByText('Estimated payment',{exact:true}).locator('..').getByText('$1,733.33',{exact:true})).toBeVisible()
 await page.getByLabel('Down payment (%)').fill('1')
 await expect(page.getByRole('status')).toContainText('at least the Canadian minimum')
})

test('rates can be filtered and inquiry API closes when disabled',async ({page,request})=>{
 await page.goto('/rates')
 await page.getByLabel('Rate type').selectOption('Variable')
 await expect(page.getByRole('row')).toHaveCount(2)
 await expect(page.getByRole('row').nth(1)).toContainText('Illustrative')
 await page.goto('/contact')
 await expect(page.getByText('Online requests are currently unavailable.',{exact:false})).toBeVisible()
 expect((await request.post('/api/inquiries',{data:{}})).status()).toBe(503)
})

for(const width of [320,375,390,768,1024,1440]){
 test(`responsive layout at ${width}px`,async ({page})=>{
  await page.setViewportSize({width,height:900})
  for(const path of ['/','/rates','/tools/mortgage-payment-calculator','/contact']){
   await page.goto(path)
   await expect(page.getByRole('heading',{level:1})).toBeVisible()
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
 })
}

test('mobile disclosure supports keyboard dismissal',async ({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('/')
 const trigger=page.getByRole('button',{name:'Open menu'})
 await trigger.click()
 const calculators=page.getByRole('button',{name:'Calculators',exact:true})
 await calculators.click()
 await expect(calculators).toHaveAttribute('aria-expanded','true')
 await page.keyboard.press('Escape')
 await expect(calculators).toHaveAttribute('aria-expanded','false')
 await expect(calculators).toBeFocused()
})

test('all remaining calculators respond to scenario inputs',async ({page})=>{
 await page.goto('/tools/mortgage-renewal-calculator')
 await expect(page.getByText('Interest savings with second rate')).toBeVisible()
 await page.getByLabel('Renewal rate (%)').fill('4.50')
 await expect(page.getByText('Interest savings with second rate').locator('..').getByText('$0.00',{exact:true})).toBeVisible()

 await page.goto('/tools/compare-mortgage-rates')
 await page.getByLabel('Second rate (%)').fill('0')
 await expect(page.getByText('Second rate payment').locator('..').getByText('$1,600.00',{exact:true})).toBeVisible()

 await page.goto('/tools/mortgage-affordability-calculator')
 await page.getByLabel('Interest rate (%)').fill('4')
 await expect(page.getByText('6.00%',{exact:true})).toBeVisible()

 await page.goto('/tools/closing-costs-calculator')
 await page.getByLabel('Purchase price ($)').fill('500000')
 await expect(page.getByText('Total estimated closing costs').locator('..').getByText('$9,475.00',{exact:true})).toBeVisible()

 await page.goto('/tools/land-transfer-tax-calculator')
 await page.getByLabel('Purchase price ($)').fill('500000')
 await page.getByLabel('Municipality').selectOption('Toronto')
 await page.getByLabel('Fully eligible first-time buyer').check()
 await expect(page.getByText('$4,475.00',{exact:true})).toBeVisible()
 await page.getByLabel('Province').selectOption('Other province')
 await expect(page.getByRole('status')).toContainText('Ontario and Toronto only')
})

test('homepage, content and tool directory links resolve', async ({page,request})=>{
 const visited = new Set<string>()
 for(const path of ['/','/mortgages','/education','/blog','/tools']){
  await page.goto(path)
  const links=await page.locator('main a[href^="/"], footer a[href^="/"]').evaluateAll(elements => elements.map(element=>element.getAttribute('href')!))
  const pending=[...new Set(links)].filter(link=>!visited.has(link))
  for(const link of pending) visited.add(link)
  const responses=await Promise.all(pending.map(async link=>({link,status:(await request.get(link)).status()})))
  for(const response of responses) expect(response.status,response.link).toBe(200)
 }
 expect(visited.size).toBeGreaterThan(50)
})
