const $=id=>document.getElementById(id), el=t=>document.createElement(t), ctx=c=>c.getContext('2d'), A=$('art'), g=ctx(A), W=A.width,H=A.height, P=$('prompt'), dlg=document.querySelector('dialog'), B=$('body')
const icons={history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',spark:'M10 4Q10 13 2 14Q10 15 10 22Q11 15 18 14Q11 13 10 4ZM19 2v7m-3.5-3.5h7',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',repeat:'M4 10a8 8 0 1 1 0 5M4 4v6h6',loop:'M3 10V8q0-3 4-3h13l-3-3m3 3-3 3M21 14v2q0 3-4 3H4l3 3m-3-3 3-3',sliders:'M3 6h5m4 0h9M3 17h10m4 0h4M8 4h4v4H8zM13 15h4v4h-4z',play:'M7 4v16l13-8Z',pause:'M8 4v16m8 0V4'}
const icon=n=>'<svg viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon)+x.innerHTML)
const presets=['Neon Trace','Particles','Ink Sketch','ASCII'], hues=[0,67,125,174,300,NaN], names=['Blue','Violet','Rose','Gold','Mint','Original'], swatches=['#477eff','#a065ff','#ff507e','#ffa541','#28e3bb','conic-gradient(red,yellow,lime,cyan,blue,magenta,red)']
let style=0,color=0,t=1,running=false,loop=false,last=0,zoom=1,src,base,edge,points=[],movie=null,custom=false,rec=null,lib=[],fx='',timer
function say(s){clearTimeout(timer);$('notice').hidden=false;$('notice').textContent=s;timer=setTimeout(()=>$('notice').hidden=true,5000)}
function button(root,text,fn){let b=el('button');b.textContent=text;b.onclick=fn;root.append(b);return b}
function modal(s){if(!rec)run(false);B.replaceChildren();$('title').textContent=s;dlg.showModal()}
$('closeBtn').onclick=()=>dlg.close()
const params=[['detail','Detail',72,10,100,'%'],['glow','Glow intensity',45,0,100,'%'],['duration','Duration',8,2,24,'s'],['dust','Star density',48,0,100,'%'],['contrast','Contrast',100,25,200,'%'],['light','Brightness',100,25,200,'%']]
function track(x){x.style.setProperty('--p',100*(x.value-x.min)/(x.max-x.min)+'%')}
const val=id=>+$ (id).value
params.forEach(([id,n,v,min,max,u],i)=>{let d=el('div');$(i<3?'controls':'extra').append(d);d.innerHTML='<label for="'+id+'">'+n+'<output></output></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+v+'">';let x=$(id);x.oninput=()=>{track(x);d.querySelector('output').textContent=x.value+u;if(src)queueEdit(id==='detail')};x.oninput()})
presets.forEach((n,i)=>{let b=button($('styles'),'',()=>{style=i;select();build();draw()});b.innerHTML='<canvas width="280" height="200"></canvas><span>'+n+'</span>'})
names.forEach((n,i)=>{let b=button($('colors'),'',()=>{color=i;select();build();draw()});b.title=n;b.style.background=swatches[i]})
function select(){for(let [id,k] of [['styles',style],['colors',color]])Array.from($(id).children).forEach((b,i)=>b.classList.toggle('active',i===k))}
select()
function sheet(w=W,h=H){let c=el('canvas');c.width=w;c.height=h;return c}
let editTimer, needsBuild=false, layers
function queueEdit(rebuild){
 needsBuild ||= rebuild
 clearTimeout(editTimer)
 editTimer=setTimeout(()=>{if(needsBuild)build();draw()},80)
}
function build(thumb=false,W=thumb?320:movie&&!rec?640:1280,H=W*25/32){
 needsBuild=false
 layers=null
let w=src.videoWidth||src.width,h=src.videoHeight||src.height,s=Math.min(W*.890625/w,H*.93/h),x=(W-w*s)/2,y=(H-h*s)/2
let c=sheet(W,H),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(src,x,y,w*s,h*s)
let m=q.getImageData(0,0,W,H),d=m.data,gray=new Uint8Array(W*H),f=q.createImageData(W,H),a=f.data,threshold=102-val('detail')
for(let j=0;j<gray.length;j++){let k=j*4;gray[j]=(d[k]*.25+d[k+1]*.55+d[k+2]*.2)*d[k+3]/255}
edge=sheet(W,H);base=sheet(W,H);let b=ctx(base);points=[]
for(let j=W+1;j<gray.length-W-1;j++){
let k=j*4,v=gray[j],z=Math.abs(gray[j-1]-gray[j+1])+Math.abs(gray[j-W]-gray[j+W]);if(z>threshold){
a[k]=110;a[k+1]=185;a[k+2]=255;a[k+3]=Math.min(255,z*2);if(j%7===0)points.push(j)}
if(style===2){d[k]=d[k+1]=d[k+2]=Math.min(255,z*2+Math.max(0,v-110)*.4);d[k+3]=255}
else if(custom&&color!==5){d[k]=z*1.4+v*.09;d[k+1]=z*2+v*.42;d[k+2]=z*3+v*.9}
}
ctx(edge).putImageData(f,0,0)
if(style===0||style===2)b.putImageData(m,0,0)
else{let step=style===1?Math.max(2,W/320):Math.max(5,W/128);b.font='bold '+Math.max(6,11*W/1280)+'px monospace';for(let r=1;r<H;r+=step)for(let l=1;l<W;l+=step){let v=gray[r*W+l];if(v<Math.max(5,86-val('detail')))continue;b.fillStyle='rgb('+v+','+(v*1.6)+','+(v*2.6)+')';if(style===1)b.fillRect(l+Math.sin(l*r)*2,r+Math.cos(l*r)*2,1+v/95,1+v/95);else b.fillText('.:;=+*#%@'[v>>5],l,r)}}
if(thumb){let p=ctx($('styles').children[style].firstChild);p.filter='hue-rotate('+[0,66,0,290][style]+'deg) brightness(135%)';p.drawImage(base,25,4,272,215,0,0,280,200)}
}
function clock(s){return '0:'+String(Math.floor(s)).padStart(2,'0')}
function reveal(limit){
g.beginPath();g.moveTo(0,-1);for(let x=0;x<=W;x+=8)g.lineTo(x,limit+Math.min(1,limit/90)*Math.min(1,Math.max(0,(H-limit)/100))*(42*Math.sin(x*.012+t*7)+18*Math.sin(x*.038)));g.lineTo(W,-1);g.clip()
}
// Composite each layer once per edit. Playback only clips cached bitmaps.
function prepare(){
 const w=running&&!rec?640:W,h=w*25/32
 const key=[w,color,val('light'),val('contrast'),val('glow')].join('/')
 if(layers?.key===key)return
 function render(image){
  const dest=sheet(w,h),q=ctx(dest)
  if(hues[color]||val('light')!==100||val('contrast')!==100)
   q.filter='hue-rotate('+(hues[color]||0)+'deg) brightness('+val('light')+'%) contrast('+val('contrast')+'%)'
  q.drawImage(image,0,0,w,h)
  q.filter='none'
  if(val('glow')){
   const small=sheet(160,125),halo=sheet(160,125),b=ctx(halo)
   ctx(small).drawImage(dest,0,0,160,125)
   b.filter='blur(1px)'
   b.drawImage(small,0,0)
   q.globalCompositeOperation='lighter'
   q.globalAlpha=val('glow')/145
   q.drawImage(halo,0,0,w,h)
  }
  return dest
 }
 layers={key,art:render(base),trace:render(edge)}
}
function draw(){
if(!base)return
prepare()
if(A.width!==layers.art.width){A.width=layers.art.width;A.height=layers.art.height}
g.setTransform(A.width/W,0,0,A.height/H,0,0)
g.fillStyle='#000';g.fillRect(0,0,W,H)
g.save()
if(/moon|चाँद/.test(fx)){g.fillStyle='#aaceff';g.beginPath();g.arc(1010,190,106,0,7);g.fill()}
if(/lightning|storm|बिजली/.test(fx)){g.strokeStyle='#99ceff';g.lineWidth=3;for(let x of [130,1110]){g.beginPath();for(let i=0;i<21;i++)g.lineTo(x+Math.sin(i*41+t*3)*51,i*44);g.stroke()}}
let progress=movie?Math.min(1,t*3):t,front=progress*2.1*H,fill=Math.max(0,(progress-.35)*1.9)*H
if(progress<.88){
 if(front<H+65){g.save();reveal(front);g.drawImage(layers.trace,0,0,W,H);g.restore()}
 else g.drawImage(layers.trace,0,0,W,H)
 // Points are in scanline order. Only visit the active band.
 if(front<H+29){
  const k=W/base.width,low=(front-29)/k*base.width,high=front/k*base.width
  let lo=0,hi=points.length
  while(lo<hi){const mid=(lo+hi)>>1;if(points[mid]<low)lo=mid+1;else hi=mid}
  g.fillStyle='white'
  for(let i=lo;i<points.length&&points[i]<high&&i<lo+500;i++){
   const j=points[i];g.fillRect(j%base.width*k,Math.floor(j/base.width)*k,3,3)
  }
 }
}
if(fill>0){
 g.save();if(fill<H)reveal(fill);g.drawImage(layers.art,0,0,W,H)
 if(style===0){g.globalAlpha=val('detail')/450;g.drawImage(layers.trace,0,0,W,H)}
 g.restore()
}
const stars=val('dust')*5
g.fillStyle=color===5?'white':swatches[color]
for(let i=0;i<stars;i++){g.globalAlpha=.45+.45*Math.sin(i+t*17);g.fillRect((i*997.53)%W,(i*i*71.21+100-t*96)%H,i%3+1,i%3+1)}
g.restore()
g.save();g.globalAlpha=Math.min(1,Math.max(0,(t-.78)/.22));g.font='italic 42px Georgia';g.textAlign='center';g.fillStyle='white';g.fillText($('quote').value,W/2,966,1170);g.restore()
$('seek').value=t*1000;track($('seek'));$('now').textContent=clock(t*val('duration'));$('end').textContent=clock(val('duration'))
}
let pending=0, interval=1000/24
function schedule(){
 if(running&&!document.hidden)pending=setTimeout(tick,Math.max(1,Math.ceil(interval-(performance.now()-last))))
}
function run(on){
 clearTimeout(pending)
 running=on&&!document.hidden
 if(movie){
  if(running){if(t>=1||t===0)movie.currentTime=0;movie.play().catch(()=>{})}
  else movie.pause()
 }
 if(!running&&rec?.state==='recording')rec.stop()
 $('play').innerHTML=icon(running?'pause':'play')
 if(running){
  if(t>=1)t=0
  interval=movie?125:1000/24
  last=performance.now()
  schedule()
 }else if(!document.hidden&&A.width!==W)draw()
}
function tick(){
 if(!running||document.hidden)return
 const ms=performance.now()
 t=Math.min(1,t+(ms-last)/1000/val('duration'));last=ms
 if(movie&&movie.readyState>=2)build()
 draw()
 const cost=performance.now()-ms
 interval=Math.min(250,Math.max(movie?125:1000/24,interval*.9,cost*2.5))
 if(t>=1){
  if(rec||!loop){run(false);return}
  t=0
 }
 schedule()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){run(false);stopVoice?.()}
 else if(!running&&A.width!==W)draw()
})
run(false)
$('play').onclick=()=>run(!running);$('replay').onclick=()=>{t=0;run(true)};$('loop').onclick=()=>{loop=!loop;$('loop').classList.toggle('active',loop)}
$('seek').oninput=()=>{run(false);t=val('seek')/1000;draw()}
$('quote').oninput=draw
function scale(v){zoom=Math.max(.5,Math.min(3,v));A.style.transform='scale('+zoom+')';$('reset').textContent=Math.round(zoom*100)+'%'}
$('minus').onclick=()=>scale(zoom-.1);$('plus').onclick=()=>scale(zoom+.1);$('reset').onclick=()=>scale(1);$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen()
$('defaults').onclick=()=>{style=color=0;fx=$('quote').value='';params.forEach(([id,n,v])=>{$(id).value=v;$(id).oninput()});scale(1);select();build();draw()}
const lion=new Image()
lion.onload=()=>{src=lion;for(style=3;style>=0;style--)build(true);style=0;build();draw()}
lion.src=lionURL
let attached=false,credit=''
function use(image,name,link='',upload=false){if(movie&&movie!==image){movie.pause();movie=null}src=image;custom=image!==lion;attached=upload;credit=link;select();build();t=0;run(true);$('attachment').hidden=!upload&&!link;$('attachment').textContent=upload?'×  '+name+' · click to detach':link?'Reference ↗  '+name:'';$('attachment').onclick=()=>{if(upload){attached=false;$('attachment').hidden=true}else window.open(link,'_blank','noopener')};lib.unshift({image,name,link,upload,color,style,fx,quote:$('quote').value});lib.length=Math.min(lib.length,8)}
$('historyBtn').onclick=()=>{modal('Session history');if(!lib.length)B.textContent='Your generated artwork will appear here.';for(let item of [...lib,{image:lion,name:'Blue lion',style:0,color:0,fx:'',quote:''}])button(B,item.name,()=>{dlg.close();style=item.style;color=item.color;fx=item.fx;$('quote').value=item.quote;use(item.image,item.name,item.link,item.upload)})}
function readImage(url){return new Promise((ok,no)=>{let im=new Image();im.crossOrigin='anonymous';im.onload=()=>ok(im);im.onerror=no;im.src=url})}
async function search(term){
modal('Select a reference');B.textContent='Searching Wikimedia Commons…'
let token=B.firstChild
try{let u=new URL('https://commons.wikimedia.org/w/api.php');u.search=new URLSearchParams({action:'query',generator:'search',gsrnamespace:6,gsrsearch:term+' filetype:bitmap',gsrlimit:10,prop:'imageinfo',iiprop:'url',iiurlwidth:960,format:'json',origin:'*'})
let data=await(await fetch(u,{signal:AbortSignal.timeout(13000)})).json()
if(B.firstChild!==token)return
let entries=Object.values(data.query?.pages||{}).sort((a,b)=>a.index-b.index);if(!entries.length)throw Error()
B.textContent='Choose an image to trace. Check its source for reuse and attribution terms.'
for(let e of entries){let info=e.imageinfo?.[0];if(!info?.thumburl)continue
let b=button(B,e.title.slice(5,55),async()=>{try{let im=await readImage(info.thumburl);dlg.close();use(im,e.title,info.descriptionurl)}catch{b.textContent='Unavailable · choose another'}});let im=el('img');im.width=86;im.src=info.thumburl;b.prepend(im)}
}catch{if(B.firstChild===token)B.textContent='No reference available. Try a shorter subject or upload a picture.'}
button(B,'Upload a reference',()=>{dlg.close();$('file').click()})}
async function generate(){
stopVoice?.();voiceStatus("")
if($('smart').checked&&P.value.trim()){
try{
let LM=window.LanguageModel
if(!LM||await LM.availability()!=='available')throw Error()
say('Reading prompt on this device…')
let session=await LM.create()
let json=await session.prompt('Translate this art request into JSON only. Keys: subject (short English image search query, empty for edits), palette (blue, gold, violet, mint, rose or original), style (neon, particles, ink or ascii), effects (moon, lightning, both or empty), quote (only if specified). Request: '+P.value)
session.destroy()
let obj=JSON.parse(json.slice(json.indexOf('{'),json.lastIndexOf('}')+1))
let k=names.findIndex(n=>n.toLowerCase()===obj.palette)
if(k>=0)color=k
let j=['neon','particles','ink','ascii'].indexOf(obj.style)
if(j>=0)style=j
fx=obj.effects==='both'?'moon lightning':String(obj.effects)
if(obj.quote)$('quote').value=obj.quote
if(attached||!obj.subject)return use(src,P.value,credit,attached)
if(/\blion\b/i.test(obj.subject))return use(lion,P.value)
return search(obj.subject)
}catch{say('On-device AI unavailable. Using keyword controls.')}
}

let p=P.value.trim().toLowerCase();if(!p&&!attached){$('replay').click();return}
let ci=[/blue|नीला/,/violet|purple/,/pink|rose|red|लाल/,/gold|orange|yellow|सुनहरा/,/green|mint|teal|हरा/,/original/].findIndex(r=>r.test(p)),si=[/neon|trace/,/particle/,/ink|sketch/,/ascii/].findIndex(r=>r.test(p))
if(ci>=0)color=ci;if(si>=0)style=si
let quote=P.value.match(/["“]([^"”]+)["”]/);if(quote)$('quote').value=quote[1]
let sec=p.match(/(\d+)\s*(seconds|sec|s)\b/);if(sec){$('duration').value=sec[1];$('duration').oninput()}
if(/brighter|more glow|increase glow/.test(p)){$('glow').value=val('glow')+25;$('glow').oninput()}
fx=p
let term=p.replace(/["“].*?["”]|\d+\s*(seconds|sec|s)\b/g,'').split(/\b(with|under|against|surrounded|beneath|in|on|behind|wearing|and add)\b/)[0].replace(/\b(i|want|to|please|an?|add|of|the|change|make|its?|this|turn|into|picture|image|draw|create|generate|outline|lines?|more|increase|brighter|eyes|glow|glowing|neon|red|rose|golden|blue|purple|violet|green|gold|pink|teal|white|yellow|orange|mint|black|original|trace|particles?|ink|sketch|ascii|art|style|quote|majestic|lightning)\b/g,' ').replace(/[^\p{L}\s]/gu,'').trim()
if(attached||!term)use(src,p||'Upload',credit,attached)
else if(/\blion\b|शेर/.test(term))use(lion,p)
else search(term)
}
$('go').onclick=generate;P.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();generate()}}
$('help').onclick=()=>{modal('Prompt guide');B.textContent='Try “Draw a gold lion with lightning and a moon” or “purple particles 12 seconds”. Other subjects open an image search. Palette words apply to the whole drawing. Put a quote in double quotes. Upload a reference and drag a box to isolate a region. Speech may use your browser’s online service. Uploaded files stay in this tab. Searches send subject keywords to Wikimedia Commons.'}
$('upload').onclick=()=>$('file').click()
$('file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''}
window.ondragover=e=>e.preventDefault();window.ondrop=e=>{e.preventDefault();loadFile(e.dataTransfer.files[0])}
async function loadFile(file){
if(!file)return
let url=URL.createObjectURL(file)
try{if(file.type.startsWith('video')){
let v=el('video');v.controls=v.playsInline=true;v.src=url;modal('Choose a frame');B.append(v);button(B,'Use current frame',()=>{if(!v.videoWidth)return;v.pause();crop(v,file.name);URL.revokeObjectURL(url)});button(B,'Animate moving clip · muted',()=>{if(!v.videoWidth)return;dlg.close();v.muted=true;v.loop=true;v.currentTime=0;movie=v;$('duration').value=Math.min(24,Math.ceil(v.duration));$('duration').oninput();use(v,file.name,'',true)});v.onerror=()=>B.textContent='Unsupported video format.'
}else{let im=await readImage(url);crop(im,file.name);URL.revokeObjectURL(url)}}catch{say('Could not open this file.')}}
function crop(im,n){
modal('Drag to select a subject')
let w=im.videoWidth||im.width,h=im.videoHeight||im.height,s=Math.min(1,1400/Math.max(w,h)),c=sheet(w*s,h*s),q=ctx(c),x=0,y=0,a=c.width,b=c.height,start
q.drawImage(im,0,0,c.width,c.height);B.append(c)
function xy(e){let r=c.getBoundingClientRect();return [Math.max(0,Math.min(c.width,(e.clientX-r.left)*c.width/r.width)),Math.max(0,Math.min(c.height,(e.clientY-r.top)*c.height/r.height))]}
c.onpointerdown=e=>{start=xy(e);c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!start)return;let [l,r]=xy(e);x=Math.min(start[0],l);y=Math.min(start[1],r);a=Math.abs(l-start[0]);b=Math.abs(r-start[1]);q.drawImage(im,0,0,c.width,c.height);q.strokeStyle='#8af';q.lineWidth=5;q.strokeRect(x,y,a,b)}
c.onpointerup=()=>start=null
function accept(x,y,a,b){if(a<3||b<3)return;let pic=sheet(a,b);ctx(pic).drawImage(im,x/s,y/s,a/s,b/s,0,0,a,b);dlg.close();use(pic,n,'',true)}
button(B,'Trace selection',()=>accept(x,y,a,b));button(B,'Trace entire frame',()=>accept(0,0,c.width,c.height))}
let stopVoice
const mic=$('mic'), statusLine=$('voiceStatus')
function voiceStatus(msg){
 statusLine.textContent=msg
 statusLine.hidden=!msg
}
const localMode=$('localVoice')
try{localMode.checked=localStorage.getItem('localVoice')==='yes'}catch{}
localMode.onchange=()=>{
 try{localStorage.setItem('localVoice',localMode.checked?'yes':'no')}catch{}
}
function offerLocal(msg){
 voiceStatus(msg+' ')
 button(statusLine,'Use on-device voice',()=>{
  localMode.checked=true
  localMode.onchange()
  mic.click()
 })
 statusLine.append(' First use downloads a speech model (tens of MB).')
}
function recordLocal(stream){
 let recorder,worker,timer,done=false,ac,finishing=false
 const chunks=[],prefix=P.value.trim(),language=$('lang').value.startsWith('hi')?'hindi':'english'
 function release(){stream.getTracks().forEach(track=>track.stop())}
 function close(message=''){
  if(done)return
  done=true
  clearTimeout(timer)
  release()
  worker?.terminate()
  ac?.close().catch(()=>{})
  stopVoice=null
  mic.classList.remove('active')
  mic.setAttribute('aria-pressed','false')
  mic.title='Speak a prompt'
  voiceStatus(message)
 }
 function finish(send=false){
  if(!send||finishing)return close()
  finishing=true
  clearTimeout(timer)
  voiceStatus('Preparing speech… Tap the mic to cancel.')
  mic.title='Cancel transcription'
  recorder.stop()
  release()
 }
 try{
  recorder=new MediaRecorder(stream)
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  recorder.onerror=()=>close('Recording failed. Check your input device.')
  recorder.onstop=async()=>{
   if(done||!finishing)return
   try{
    ac=new AudioContext({sampleRate:16000})
    const samples=await ac.decodeAudioData(await new Blob(chunks,{type:recorder.mimeType}).arrayBuffer())
    if(done)return
    const audio=samples.getChannelData(0).slice()
    if(samples.duration<.35||!audio.some(v=>Math.abs(v)>.01))return close('No clear audio. Tap the mic and speak for a little longer.')
    voiceStatus('Loading on-device voice… Tap the mic to cancel.')
    worker=new Worker('speech.js?v=1',{type:'module'})
    timer=setTimeout(()=>close('Speech model timed out. Check your connection and try again.'),120000)
    worker.onerror=()=>close('Could not load on-device speech. Check your connection or try Chrome.')
    worker.onmessage=({data})=>{
     if(done)return
     if(data.ready)return voiceStatus('Transcribing on this device… Tap the mic to cancel.')
     if(data.error)return close('Speech model unavailable. Check your connection or try Chrome.')
     if(!data.text)return close('No speech detected. Try again.')
     P.value=[prefix,data.text].filter(Boolean).join(' ')
     close()
     generate()
    }
    worker.postMessage({audio,language},[audio.buffer])
   }catch{close('Could not read the recording. Try Chrome.')}
  }
  stopVoice=finish
  mic.title='Finish and generate'
  voiceStatus('Recording on device. Speak, then tap the mic to generate (15 seconds max).')
  recorder.start()
  timer=setTimeout(()=>finish(true),15000)
 }catch{close('This browser cannot record audio. Open Traceborn in Chrome.')}
}
mic.onclick=async()=>{
 if(stopVoice)return stopVoice(true)
 if(!navigator.mediaDevices?.getUserMedia)return voiceStatus('This browser does not expose microphone access. Open Traceborn directly in Chrome.')
 let cancelled=false
 function reset(){
  cancelled=true
  mic.classList.remove('active')
  mic.setAttribute('aria-pressed','false')
  mic.title='Speak a prompt'
  stopVoice=null
  voiceStatus('')
 }
 stopVoice=reset
 mic.classList.add('active')
 mic.title='Cancel microphone request'
 mic.setAttribute('aria-pressed','true')
 voiceStatus('Requesting microphone access… Choose Allow if prompted.')
 let stream
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
 }catch(e){
  if(cancelled)return
  reset()
  const errors={
   NotAllowedError:'Microphone blocked. In site settings, set Microphone to Allow and reload. If unavailable here, open Traceborn directly in Chrome and allow mic access.',
   NotFoundError:'No microphone detected. Check your Windows input device.',
   NotReadableError:'Microphone unavailable. Close other recording apps and try again.'
  }
  return voiceStatus(errors[e.name]||'Unable to access the microphone. Check browser and Windows microphone permissions.')
 }
 if(!cancelled&&localMode.checked)return recordLocal(stream)
 stream.getTracks().forEach(track=>track.stop())
 if(cancelled)return
 reset()
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R)return offerLocal('Mic allowed. This browser lacks built-in transcription.')
 let r,done=false,finishing=false,timeout,spoken=''
 const prefix=P.value.trim()
 function end(){
  done=true
  clearTimeout(timeout)
  stopVoice=null
  mic.classList.remove('active')
  mic.setAttribute('aria-pressed','false')
  mic.title='Speak a prompt'
  voiceStatus('')
 }
 function cancel(){
  end()
  try{r.abort()}catch{}
 }
 function submit(){
  if(done)return
  if(!spoken)return fail('no-speech')
  end()
  try{r.stop()}catch{}
  generate()
 }
 function fail(code){
  if(done)return
  cancel()
  const errors={
   'not-allowed':'Browser denied speech recognition.',
   'service-not-allowed':'Speech service blocked. Try opening Traceborn directly in Chrome.',
   'audio-capture':'No microphone available. Check your Windows input device.',
   'no-speech':'No speech detected. Try again and check your voice language under More options.',
   'network':'Speech service unreachable. Check your connection or try Chrome.',
   'language-not-supported':'Choose another voice language under More options.',
   'timeout':'Speech recognition timed out. Try Chrome or check microphone permissions.'
  }
  if(code==='no-speech')return voiceStatus(errors[code])
  offerLocal('Microphone allowed. '+(errors[code]||'Speech recognition unavailable.'))
 }
 stopVoice=(finish=false)=>{
  if(done)return
  if(!finish)return cancel()
  if(finishing)return
  finishing=true
  voiceStatus('Finishing transcription…')
  clearTimeout(timeout)
  timeout=setTimeout(submit,2500)
  try{r.stop()}catch{submit()}
 }
 try{
  r=new R()
  r.lang=$('lang').value
  r.interimResults=true
  r.continuous=false
  mic.classList.add('active')
  mic.title='Finish and generate'
  mic.setAttribute('aria-pressed','true')
  voiceStatus('Starting microphone… Allow access if asked.')
  r.onstart=()=>{
   if(done||finishing)return
   voiceStatus('Listening… Speak, then pause or tap the mic to generate.')
   clearTimeout(timeout)
   timeout=setTimeout(()=>stopVoice?.(true),30000)
  }
  r.onresult=e=>{
   if(done)return
   const results=Array.from(e.results)
   spoken=results.map(x=>x[0]?.transcript?.trim()).filter(Boolean).join(' ')
   P.value=[prefix,spoken].filter(Boolean).join(' ')
   P.scrollTop=P.scrollHeight
   if(spoken&&results.every(x=>x.isFinal))submit()
  }
  r.onerror=e=>fail(e.error)
  r.onend=()=>{if(!done)submit()}
  timeout=setTimeout(()=>fail('timeout'),20000)
  r.start()
 }catch(e){fail(e.name==='NotAllowedError'?'not-allowed':'unsupported')}
}
P.addEventListener('input',()=>{stopVoice?.();voiceStatus('')})
function save(blob,name){let a=el('a');a.href=URL.createObjectURL(blob);a.download='Traceborn.'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
$('exportBtn').onclick=()=>{
if(rec){rec.stop();run(false);return}
modal('Export artwork')
if(credit){let a=el('a');a.href=credit;a.target='_blank';a.textContent='Reference credits and license ↗';B.append(a)}
for(let type of ['png','jpeg'])button(B,'Current frame · '+type.toUpperCase(),()=>{dlg.close();A.toBlob(b=>save(b,type),'image/'+type,.96)})
if(window.MediaRecorder&&A.captureStream)button(B,'Record full reveal · Video',()=>{dlg.close();let chunks=[],stream=A.captureStream(24),type=['video/mp4','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));rec=new MediaRecorder(stream,type?{mimeType:type}:{});rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{save(new Blob(chunks,{type:rec.mimeType}),rec.mimeType.includes('mp4')?'mp4':'webm');stream.getTracks().forEach(x=>x.stop());rec=null;$('exportBtn').innerHTML=icon('download')+'Export'};t=0;draw();rec.start();$('exportBtn').textContent='Stop & save';run(true)})
}

