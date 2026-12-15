const $=s=>document.querySelector(s), art=new Image(), panels=[...document.querySelectorAll('canvas')]
const names=['Whisperwood','Palace of Jaipur','The Sunken Court','Midnight Bazaar']
// Local painting coordinates, ellipse radii and change type
const maps=[
 [[46,324,60,25,150],[307,47,13,13,170],[501,111,18,16,'star'],[114,171,14,13,'flower'],[448,325,14,14,'twin'],[90,590,26,13,215]],
 [[361,111,26,27,155],[67,388,26,23,130],[440,516,20,11,'pink'],[248,120,19,19,'star'],[564,308,24,21,100],[206,463,13,13,'flower']],
 [[164,319,25,16,190],[450,39,30,17,110],[307,92,14,14,'star'],[478,581,32,30,160],[222,289,10,10,'bubble'],[275,447,23,17,175],[353,191,13,13,'bubble']],
 [[548,56,33,29,155],[439,54,22,26,125],[292,152,17,23,185],[83,271,21,13,110],[381,550,16,16,'star'],[570,483,15,15,'flower'],[143,128,11,11,'star']]
]
let level,found,score,hints,start,elapsed,flash,enabled=true,audio,done
const modal=$('dialog')
function tone(freq){
 if(!enabled)return
 audio??=new AudioContext()
 const osc=audio.createOscillator(),g=audio.createGain()
 osc.frequency.value=freq;osc.type='sine';osc.connect(g).connect(audio.destination)
 g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.45)
 osc.start();osc.stop(audio.currentTime+.5)
}
function painting(side){
 const c=document.createElement('canvas');c.width=c.height=627
 const p=c.getContext('2d'),sx=level%2*627,sy=Math.floor(level/2)*627
 p.drawImage(art,sx,sy,627,627,0,0,627,627)
 if(side)for(const [x,y,w,h,k] of maps[level]){
 p.save();p.translate(x,y)
 p.beginPath();p.ellipse(0,0,w,h,0,0,7);p.clip()
 if(typeof k==='number'||k==='pink'){
 p.filter=k==='pink'?'sepia(1) saturate(7) hue-rotate(270deg)':'hue-rotate('+k+'deg) saturate(1.4)'
 p.drawImage(art,-sx-x,-sy-y)
 }else if(k==='twin'){
 p.restore();p.save();p.translate(x,y)
 p.beginPath();p.arc(0,0,13,0,7);p.clip();p.drawImage(art,-x+27,-y-20)
 }else if(k==='bubble'){
 p.strokeStyle='#eaffff';p.lineWidth=2;p.beginPath();p.arc(0,0,w-2,0,7);p.stroke();p.fillStyle='white';p.fillRect(-4,-6,4,3)
 }else{
 p.shadowBlur=6;p.shadowColor='#fd8';p.fillStyle='#fff6bc'
 if(k==='flower'){
 for(let i=0;i<6;i++){p.rotate(Math.PI/3);p.beginPath();p.ellipse(0,-6,3,6,0,0,7);p.fill()}
 p.fillStyle='#ed8029';p.beginPath();p.arc(0,0,4,0,7);p.fill()
 }else{p.beginPath();for(let i=0;i<8;i++){p.lineTo(0,i%2?4:Math.min(w,h)-1);p.rotate(Math.PI/4)}p.fill()}
 }
 p.restore()
 }
 return c
}
let base
function load(n){
 level=n;found=new Map();score=0;hints=2;flash=null;done=false;elapsed=0;start=performance.now()
 base=[painting(0),painting(1)]
 $('nav').childNodes.forEach((e,i)=>e.className=i===level?'active':'')
 $('#scene').textContent=names[n];update()
}
function update(){
 $('#left').textContent='◆ '.repeat(found.size)+'◇ '.repeat(maps[level].length-found.size)+'  '+(maps[level].length-found.size)+' remaining'
 $('#points').textContent='Score  '+score
 $('#hint').textContent='✧ Hint (H) · '+hints;$('#hint').disabled=!hints
}
function clock(){return elapsed+(modal.open?0:performance.now()-start)}
function stop(win){
 elapsed=clock();done=win;modal.showModal()
 $('dialog h2').textContent=win?'✧ '+names[level]+' complete':'Paused'
 $('dialog p').textContent=score+' points · '+Math.floor(elapsed/1000)+' seconds'
 $('#resume').textContent=win?level===3?'Play again':'Next wonder →':'Continue'
}
$('#resume').onclick=()=>{modal.close();start=performance.now();if(done)load((level+1)%4)}
modal.oncancel=e=>{e.preventDefault();$('#resume').click()}
$('#pause').onclick=()=>stop(false)
$('#sound').onclick=e=>{enabled=!enabled;e.target.textContent=enabled?'Sound on':'Sound off';tone(630)}
$('#hint').onclick=()=>{
 if(!hints)return
 hints--;score-=30
 const [x,y]=maps[level].find((a,i)=>!found.has(i))
 flash=[x,y,performance.now(),true];tone(500);update()
}
onkeydown=e=>{
 if(!base||e.repeat)return
 if(e.key.toLowerCase()==='p'&&!done)(modal.open?$('#resume'):$('#pause')).click()
 if(!modal.open&&e.key.toLowerCase()==='h')$('#hint').click()
}
for(const el of panels){
 el.width=el.height=627
 el.onclick=e=>{
 const x=e.offsetX*627/el.clientWidth,y=e.offsetY*627/el.clientHeight
 const i=maps[level].findIndex(([a,b,w,h])=>((x-a)/(w+9))**2+((y-b)/(h+9))**2<=1)
 if(found.has(i))return
 if(i<0){flash=[x,y,performance.now(),false];score-=15;tone(140)}
 else{flash=null;found.set(i,performance.now());score+=100;tone(440*2**(found.size/6))}
 update()
 if(found.size===maps[level].length){score+=Math.max(0,180-Math.floor(clock()/1000));update();stop(true)}
 }
}
function render(t){
 const s=Math.floor(clock()/1000)
 $('time').textContent='◷  '+[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
 panels.forEach((el,j)=>{
 const p=el.getContext('2d');p.drawImage(base[j],0,0)
 function ring(x,y,r,color){
 p.beginPath();p.arc(x,y,r,0,7);p.strokeStyle='#102438bb';p.lineWidth=7;p.stroke();p.strokeStyle=color;p.lineWidth=4;p.stroke()
 }
 for(const [i,at] of found){
 const [x,y,w,h]=maps[level][i]
 ring(x,y,Math.max(w,h)+8+14*Math.exp(-Math.max(0,t-at)/110),'#65ffcc')
 }
 if(flash){
 const [x,y,at,h]=flash
 if(t-at<(h?2500:450))ring(x,y,h?52+8*Math.sin(t/120):14,h?'#ffdb72':'#ff6969')
 }
 })
 requestAnimationFrame(render)
}
art.onload=()=>{
 names.forEach((name,i)=>{const b=document.createElement('button');b.textContent=i+1;b.title=name;b.onclick=()=>load(i);$('nav').append(b)})
 load(0);requestAnimationFrame(render)
}
art.src='worlds.png'

