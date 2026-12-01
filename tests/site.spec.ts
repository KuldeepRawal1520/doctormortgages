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
 await expect(page.getByText('Estimated payment',{exact:true}).locator('..').getByText('$2,878.06',{exact:true})).toBeVisible()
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
 await page.keyboard.press('Escape')
 await expect(page.getByRole('button',{name:'Open menu'})).toBeFocused()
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
 await expect(page.getByText('Total estimated closing costs').locator('..').getByText('$9,447.84',{exact:true})).toBeVisible()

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

test('affordability explains unavailable financing and supports eligible insured amortization',async ({page})=>{
 await page.goto('/tools/mortgage-affordability-calculator')
 await page.getByLabel('Down payment ($)').fill('0')
 await expect(page.getByRole('status')).toContainText('available down payment funds')
 await page.getByLabel('Down payment ($)').fill('35000')
 await page.getByLabel('Monthly debt payments ($)').fill('10000')
 await expect(page.getByRole('status')).toContainText('no qualifying mortgage payment')
 await page.getByLabel('Monthly debt payments ($)').fill('200')
 await page.getByLabel('Amortization (years)').fill('25.5')
 await expect(page.getByRole('status')).toContainText('amortization')
 await page.getByLabel('Amortization (years)').fill('30')
 await page.getByLabel('Eligible first-time buyer or buying a newly built home').check()
 await expect(page.getByText('Estimated purchasing power')).toBeVisible()
})

test('checklist restores progress before the next interaction',async ({page})=>{
 await page.goto('/tools/mortgage-checklist')
 const item=page.getByRole('checkbox',{name:'Recent pay statements'})
 await item.check()
 await page.reload()
 await expect(item).toBeChecked()
 await item.uncheck()
 await expect(page.getByText('0 of 9 items checked')).toBeVisible()
})

test('prepayment analyzer compares zero and positive extra payments on mobile',async ({page})=>{
 await page.setViewportSize({width:320,height:850})
 await page.goto('/tools/prepayment-analyzer')
 const monthly=page.getByLabel('Extra payment each month ($)')
 await page.getByLabel('Lump sum at each year-end ($)').fill('0')
 await monthly.fill('0')
 await expect(page.getByRole('status')).toContainText('$0.00 less estimated interest · 0 months sooner')
 await monthly.fill('100')
 await expect(page.getByRole('status')).toHaveText(/ [1-9]\d* months sooner/)
 await monthly.fill('-10')
 await expect(page.getByRole('status')).toContainText('Enter a valid')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('new education guides, renewal options and application preparation join the existing journeys',async ({page,request})=>{
 for(const slug of ['mortgage-documents','new-build-financing','overlapping-closing-dates','mortgage-fees']){
  const response=await request.get(`/education/${slug}`)
  expect(response.ok()).toBeTruthy()
  expect(await response.text()).toContain('Apply this to your plans')
 }
 await page.goto('/mortgages/mortgage-renewal')
 await expect(page.getByRole('heading',{name:'Compare three paths at maturity'})).toBeVisible()
 await expect(page.getByRole('link',{name:'Set a renewal reminder'})).toHaveAttribute('href','/tools/renewal-reminder')
 await page.goto('/apply')
 await expect(page.getByRole('link',{name:'See the mortgage documents guide'})).toBeVisible()
 await expect(page.getByRole('link',{name:'Book a Free Consultation'}).last()).toBeVisible()
 await page.goto('/search')
 await page.getByRole('searchbox').fill('prepayment analyzer')
 await expect(page.getByRole('link',{name:'Mortgage prepayment analyzer'})).toHaveAttribute('href','/tools/prepayment-analyzer')
})

test('Realtor sheet updates, prints and downloads a PDF',async ({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.goto('/tools/realtor-financing-sheet')
 await page.getByLabel('Annual interest rate (%)').fill('0')
 await expect(page.getByText('$1,733.33',{exact:true})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
 const downloaded=page.waitForEvent('download')
 await page.getByRole('button',{name:'Download PDF'}).click()
 const file=await downloaded
 expect(file.suggestedFilename()).toBe('doctor-mortgages-financing-estimate.pdf')
 const stream=await file.createReadStream()
 const chunks:Buffer[]=[]
 for await (const chunk of stream) chunks.push(Buffer.from(chunk))
 expect(Buffer.concat(chunks).subarray(0,5).toString()).toBe('%PDF-')
 await page.emulateMedia({media:'print'})
 await expect(page.getByRole('heading',{name:'Financing estimate'})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Property and financing assumptions'})).toBeHidden()
})

test('development indexing and customer data gates stay closed',async ({page,request})=>{
 await page.goto('/')
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/)
 expect(await (await request.get('/robots.txt')).text()).toContain('Allow: /')
 expect(await (await request.get('/robots.txt')).text()).not.toContain('Disallow: /')
 await page.goto('/tools/renewal-reminder')
 await expect(page.getByText(/Email reminders are currently unavailable/)).toBeVisible()
 await expect(page.getByRole('button',{name:'Request email reminder'})).toHaveCount(0)
 await page.getByLabel('Mortgage maturity date').fill('2030-01-01')
 const downloadable=page.waitForEvent('download')
 await page.getByRole('button',{name:'Download calendar reminder'}).click()
 expect((await downloadable).suggestedFilename()).toBe('mortgage-renewal.ics')
 for(const path of ['/api/inquiries','/api/renewal-reminders','/api/renewal-reminders/confirm']) expect((await request.post(path,{data:{}})).status()).toBe(503)
 expect((await request.get('/api/renewal-reminders/deliver')).status()).toBe(503)
})

test('public consultation and profile links are present on key pages',async ({page})=>{
 for(const path of ['/','/mortgages/mortgage-renewal','/about','/contact']){
  await page.goto(path)
  await expect(page.locator('main').getByRole('link',{name:'Book a Free Consultation'}).first()).toBeVisible()
 }
 for(const region of [page.locator('.utility'),page.locator('footer'),page.locator('main')]){
  const instagram=region.getByRole('link',{name:'Doctor Mortgages on Instagram'})
  const linkedin=region.getByRole('link',{name:'Meet Patel on LinkedIn'})
  await expect(instagram).toHaveAttribute('href','https://www.instagram.com/doctormortgages/')
  await expect(linkedin).toHaveAttribute('href','https://www.linkedin.com/in/meet-patel-a5272b20b/')
  for(const link of [instagram,linkedin]){
   await expect(link).toHaveAttribute('target','_blank')
   await expect(link).toHaveAttribute('rel','noopener noreferrer')
  }
 }
})

for(const width of [320,1440]){
 test(`Calendly dialog and fallback work at ${width}px`,async ({page})=>{
  await page.setViewportSize({width,height:850})
  await page.route('https://calendly.com/**',route=>route.fulfill({contentType:'text/html',body:'<h1>Calendly fixture</h1>'}))
  await page.goto('/')
  await expect(page.getByTitle('Calendly consultation booking')).toHaveCount(0)
  const booking=page.locator('main').getByRole('link',{name:'Book a Free Consultation'}).first()
  await booking.click()
  const dialog=page.getByRole('dialog',{name:'Book a Free Consultation'})
  await expect(dialog).toBeVisible()
  const frame=dialog.getByTitle('Calendly consultation booking')
  await expect(frame).toHaveAttribute('src',/^https:\/\/calendly\.com\/doctormortgages\/30min\?.*embed_type=Inline/)
  await expect(frame.contentFrame().getByRole('heading',{name:'Calendly fixture'})).toBeVisible()
  await expect(dialog.getByRole('link',{name:'Open in Calendly'})).toHaveAttribute('href','https://calendly.com/doctormortgages/30min')
  expect((await dialog.boundingBox())!.width).toBeLessThanOrEqual(width)
  await dialog.getByRole('button',{name:'Close booking'}).click()
  await expect(dialog).toBeHidden()
  await expect(booking).toBeFocused()
 })
}
