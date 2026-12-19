import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
const p=await b.newPage({viewport:{width:390,height:844}})
await p.evaluate(()=>window.ChromaFiles={save(name,data){window.out=[name,data]}})
await p.setContent(fs.readFileSync('native/assets/Chroma.html','utf8'))
await p.waitForSelector('.current')
await p.locator('.palette').nth(1).click()
for(const fmt of ['PDF','PNG','ASE','CSV']){
 await p.evaluate(()=>window.out=null)
 await p.click('header .dark')
 await p.getByText(fmt+' ·').click()
 await p.waitForFunction(()=>!!window.out)
 const [name,data]=await p.evaluate(()=>window.out)
 const buf=Buffer.from(data,'base64')
 assert.equal(buf.subarray(0,4).toString('hex'),{PDF:'25504446',ASE:'41534546',PNG:'89504e47',CSV:'526f6c65'}[fmt])
 console.log(name,buf.length)
}
}finally{await b.close()}
