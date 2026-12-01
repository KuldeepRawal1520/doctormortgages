import { business } from '@/config/business'

export async function createFinancingPdf(rows: readonly (readonly [string,string])[]) {
 const {PDFDocument, StandardFonts, rgb} = await import('pdf-lib')
 const document = await PDFDocument.create()
 document.setTitle('Doctor Mortgages | Realtor financing estimate')
 const page = document.addPage([612,792])
 const normal = await document.embedFont(StandardFonts.Helvetica)
 const bold = await document.embedFont(StandardFonts.HelveticaBold)
 const ink = rgb(.13,.18,.12)
 const peach = rgb(249/255,234/255,215/255)
 const lime = rgb(191/255,226/255,58/255)
 page.drawRectangle({x:0,y:674,width:612,height:118,color:peach})
 page.drawRectangle({x:44,y:731,width:18,height:18,color:lime})
 page.drawText(business.name,{x:71,y:734,size:16,font:bold,color:ink})
 page.drawText('Realtor financing estimate',{x:44,y:694,size:24,font:bold,color:ink})
 let y = 643
 for(const [label,value] of rows) {
  page.drawText(label,{x:44,y,size:11,font:normal,color:ink})
  page.drawText(value,{x:568-bold.widthOfTextAtSize(value,11),y,size:11,font:bold,color:ink})
  page.drawLine({start:{x:44,y:y-8},end:{x:568,y:y-8},thickness:.5,color:peach})
  y-=29
 }
 page.drawText('Illustrative planning estimate. Rates, terms and qualification depend on the lender.',{x:44,y:y-10,size:10,font:normal,color:ink})
 page.drawText('Closing costs, income qualification and property eligibility require separate review.',{x:44,y:y-25,size:10,font:normal,color:ink})
 page.drawText(`${business.owner} | ${business.brokerage} | ${business.phone}`,{x:44,y:71,size:10,font:bold,color:ink})
 page.drawText(`Ontario agent licence ${business.agentLicence} | Brokerage licence ${business.brokerageLicence}`,{x:44,y:54,size:9,font:normal,color:ink})
 return document.save()
}
