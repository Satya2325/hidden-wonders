import {spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--in-process-gpu','--host-resolver-rules=MAP * ~NOTFOUND','--remote-debugging-pipe','--disable-background-networking','--no-first-run','--user-data-dir='+tmpdir()+'/wonder'+process.pid,'about:blank'],{stdio:['ignore','ignore','inherit','pipe','pipe']})
let id=0,buf='',sessionId
const pending=new Map()
chrome.stdio[4].on('data',b=>{
 buf+=b
 while(buf.includes('\0')){
 const k=buf.indexOf('\0'),a=JSON.parse(buf.slice(0,k));buf=buf.slice(k+1)
 if(a.id)pending.get(a.id)(a)
 }
})
function send(method,params={}){
 return new Promise(resolve=>{pending.set(++id,resolve);chrome.stdio[3].write(JSON.stringify({method,params,id,sessionId})+'\0')}).then(a=>{if(a.error)throw Error(a.error.message);return a.result})
}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function js(expression){
 const r=await send('Runtime.evaluate',{expression,returnByValue:true})
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description)
 return r.result.value
}
const timeout=setTimeout(()=>chrome.kill(),30000)
try{
const {targetId}=(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page')
sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
await send('Emulation.setDeviceMetricsOverride',{width:1120,height:756,deviceScaleFactor:1,mobile:false})
await send('Page.navigate',{url:pathToFileURL('game/index.html').href})
for(let i=0;i<60 && !await js('typeof base!=="undefined" && !!base');i++)await wait(100)
for(let n=0;n<4;n++){
 const map=await js('maps[level]')
 if(await js('level')!==n)throw Error('level')
 const click=async(x,y,j)=>{
 const [a,b,w]=await js('(()=>{const r=panels['+j+'].getBoundingClientRect();return [r.x,r.y,r.width]})()')
 for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:a+x*w/627,y:b+y*w/627,button:'left',clickCount:1})
 }
 await click(5,5,0)
 if(await js('score')!==-15)throw Error('miss')
 for(let i=0;i<map.length;i++){
 const [x,y]=map[i]
 await click(x,y,i%2)
 if(await js('found.size')!==i+1)throw Error('hit '+i)
 if(i+1<map.length)await click(x,y,1-i%2)
 if(await js('found.size')!==i+1)throw Error('duplicate')
 if(i===1){
 await wait(650)
 const {data}=await send('Page.captureScreenshot',{format:'jpeg',quality:73})
 writeFileSync('screenshots/0'+(n+1)+'.jpg',Buffer.from(data,'base64'))
 }
 }
 if(!await js('done && modal.open'))throw Error('finish')
 console.log('Passed',n+1,map.length)
 await js("document.querySelector('#resume').click()")
}
await js("document.querySelector('#hint').click();document.querySelector('#pause').click()")
if(!await js('modal.open && hints===1 && score===-30'))throw Error('pause or hint')
}finally{clearTimeout(timeout);chrome.kill()}






