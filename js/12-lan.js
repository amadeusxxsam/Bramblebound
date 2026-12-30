// Bramblebound 0.9 - Friend match without internet: two devices in the same Wi-Fi or hotspot, connected directly (WebRTC). Has to come after 09-online.js.
// The fight itself is the one of 09-online.js, only the wire is another one: NET.lan is true and NET.link is made by lanWire().
//
// Two devices that have no server in common must show each other where they are. That is what the two QR codes are for:
//   1. who opens the match shows a code (O), the friend scans it     2. the friend's device shows its answer (A), the first one scans it
// A code is an address of the game with '#lan=...' at its end, so the ordinary camera app of a phone can read it as well.
// It holds the few parts of a connection offer that differ; the rest is always the same and is put back by lanSdp().

const LAN={pc:null,dc:null,step:'',code:'',err:'',stream:null,scan:0,want:''}
const lanCan=()=>typeof RTCPeerConnection!=='undefined'

/* ---------- Codes ---------- */
const lanB64=h=>acB64(new Uint8Array(h.split(':').map(x=>parseInt(x,16))))
const lanHex=s=>[...atob(s.replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0).toString(16).padStart(2,'0').toUpperCase()).join(':')
function lanPack(kind,sdp){
 const get=r=>(sdp.match(r)||[])[1]||'',at=[]
 for(const m of sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gim)){
  const a=m[1].toLowerCase(),md=/^([0-9a-f-]{36})\.local$/.exec(a);at.push([md?1:a.includes(':')?2:0,(md?'m'+md[1].replace(/-/g,''):a.includes(':')?'['+a+']':a)+':'+m[2]])
 }
 at.sort((a,b)=>a[0]-b[0]);const list=at.filter((x,i)=>x[0]<2||!at.some(y=>y[0]<2)).slice(0,4).map(x=>x[1])
 if(!list.length)return ''
 return [kind,get(/^a=ice-ufrag:(\S+)/m),get(/^a=ice-pwd:(\S+)/m),lanB64(get(/^a=fingerprint:sha-256 (\S+)/mi)),list.join(',')].join('~')
}
// Only exactly what a code may contain is let through
function lanRead(s){
 let t=String(s||'').trim();const i=t.indexOf('#lan=');if(i>=0)t=t.slice(i+5);try{t=decodeURIComponent(t)}catch{}
 const p=t.split('~');if(p.length!==5||!/^[OA]$/.test(p[0])||!/^[\w+/]{4,256}$/.test(p[1])||!/^[\w+/]{22,256}$/.test(p[2])||!/^[\w-]{43}$/.test(p[3]))return null
 const at=p[4].split(',').slice(0,4).map(a=>{
  let m=/^m([0-9a-f]{32}):(\d{1,5})$/.exec(a);if(m)return [m[1].replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5')+'.local',m[2]]
  m=/^(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/.exec(a);if(m)return [m[1],m[2]]
  m=/^\[([0-9a-f:]{2,39})\]:(\d{1,5})$/.exec(a);return m?[m[1],m[2]]:null
 }).filter(Boolean)
 return at.length?{kind:p[0],ufrag:p[1],pwd:p[2],fp:lanHex(p[3]),at}:null
}
const lanSdp=c=>['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0','a=ice-ufrag:'+c.ufrag,'a=ice-pwd:'+c.pwd,'a=fingerprint:sha-256 '+c.fp,'a=setup:'+(c.kind==='O'?'actpass':'active'),'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',
 ...c.at.map(([ip,port],i)=>`a=candidate:${i+1} 1 udp ${2122260223-i*256} ${ip} ${port} typ host`),'a=end-of-candidates',''].join('\r\n')
const lanUrl=code=>location.origin+location.pathname+'#lan='+code

/* ---------- The wire ---------- */
function lanEnter(host){
 netLeave();Object.assign(NET,{lan:true,code:'LAN',host,id:netRandom(12),say:'',openAt:netNow(),seen:netNow()})
 const pc=LAN.pc=new RTCPeerConnection({iceServers:[]});LAN.err=''
 const wire=dc=>{
  LAN.dc=dc
  dc.onopen=()=>{if(LAN.dc!==dc)return;LAN.step='';lanEye(false);NET.seen=netNow();netUp(true);if(!B)netDraw()}
  dc.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}try{netGet(m)}catch(x){console.error('[Bramblebound lan]',x)}}
  dc.onclose=()=>{if(LAN.dc!==dc)return;netUp(false);if(!B)netDraw()}
 }
 if(host)wire(pc.createDataChannel('bramble'));else pc.ondatachannel=e=>wire(e.channel)
 pc.onconnectionstatechange=()=>{
  if(LAN.pc!==pc)return;const s=pc.connectionState
  if(s==='connected'){if(LAN.dc?.readyState==='open')netUp(true)}
  else if(s==='disconnected')netUp(false)
  else if(s==='failed'){netUp(false);if(LAN.step){LAN.err='The two devices cannot reach each other. Are both in the same Wi-Fi or hotspot? Some hotspots and guest networks keep devices apart.';LAN.step='';lanStop();netDraw()}}
 }
 NET.link={send(m){if(LAN.dc?.readyState==='open')LAN.dc.send(JSON.stringify(m))},close(){setTimeout(()=>{try{pc.close()}catch{}},200);if(LAN.pc===pc){LAN.pc=LAN.dc=null}}}
 return pc
}
const lanGathered=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})})
function lanStop(){lanEye(false);LAN.step='';LAN.code='';if(NET.lan)netLeave()}

async function lanHost(){
 LAN.step='busy';LAN.err='';netDraw()
 // With the camera allowed, browsers give the real address in the network; without it only a hidden name that not every hotspot can look up
 await lanEye(true).catch(()=>{})
 try{
  const pc=lanEnter(true);await pc.setLocalDescription(await pc.createOffer());await lanGathered(pc);if(LAN.pc!==pc)return
  LAN.code=lanPack('O',pc.localDescription.sdp);if(!LAN.code)throw 0;LAN.step='offer'
 }catch{lanStop();LAN.err='This device is in no network. Join the same Wi-Fi or hotspot as your friend first.'}
 lanEye(false);netDraw()
}
function lanGuest(){if(!S.born)return toast('Choose your class first');LAN.err='';LAN.want='O';LAN.step='scan';netDraw();lanScan()}
async function lanCode(text){
 const c=lanRead(text);if(!c)return false
 if(c.kind!==(LAN.want||c.kind)){LAN.err=c.kind==='O'?'That is the first code. You need the answer on your friend’s screen.':'That is an answer. You need the first code on your friend’s screen.';lanSay();return false}
 clearTimeout(LAN.scan);LAN.scan=0
 try{
  if(c.kind==='A'){
   if(!LAN.pc||!NET.host)return false
   LAN.want='';await LAN.pc.setRemoteDescription({type:'answer',sdp:lanSdp(c)});LAN.step='wait';lanEye(false);netDraw();return true
  }
  LAN.want='';LAN.step='busy';const pc=lanEnter(false);LAN.step='busy';netDraw()
  await pc.setRemoteDescription({type:'offer',sdp:lanSdp(c)});await pc.setLocalDescription(await pc.createAnswer());await lanGathered(pc);if(LAN.pc!==pc)return true
  LAN.code=lanPack('A',pc.localDescription.sdp);if(!LAN.code)throw 0;if(LAN.step==='busy')LAN.step='answer'
 }catch(e){console.warn('[Bramblebound lan]',e);lanStop();LAN.err='This code did not work. Please start again on both devices.'}
 lanEye(false);if(!B)netDraw();return true
}

/* ---------- The camera ---------- */
async function lanEye(on){
 if(!on){clearTimeout(LAN.scan);LAN.scan=0;LAN.stream?.getTracks().forEach(t=>t.stop());LAN.stream=null;return}
 if(LAN.stream?.active)return LAN.stream
 return LAN.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
}
let lanReader=null
function lanLoad(){ // the reader: the browser's own if it has one, else jsQR
 return lanReader??=(async()=>{
  try{if('BarcodeDetector' in window&&(await BarcodeDetector.getSupportedFormats()).includes('qr_code')){const d=new BarcodeDetector({formats:['qr_code']});return async cv=>(await d.detect(cv))[0]?.rawValue}}catch{}
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/lib/jsQR.js?v=1.4.0';s.onload=ok;s.onerror=no;document.head.append(s)})
  return async cv=>{const im=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height);return jsQR(im.data,im.width,im.height,{inversionAttempts:'dontInvert'})?.data}
 })().catch(e=>{lanReader=null;throw e})
}
async function lanScan(){
 let st,read;try{st=await lanEye(true)}catch(e){LAN.err=e?.name==='NotAllowedError'?'The game may not use the camera. Allow it in the browser, or type the code in below.':'There is no camera here. Paste the code below instead.';return lanSay()}
 try{read=await lanLoad()}catch{LAN.err='The code reader could not be loaded. Paste the code below instead.';return lanSay()}
 if(LAN.step!=='scan')return lanEye(false)
 const v=M.querySelector('.lan-eye video');if(!v)return;v.srcObject=st;v.play().catch(()=>{})
 const cv=document.createElement('canvas'),q=cv.getContext('2d',{willReadFrequently:true})
 const look=async()=>{
  if(LAN.step!=='scan'||!v.isConnected)return
  if(v.videoWidth){const k=Math.min(1,720/v.videoWidth);cv.width=Math.round(v.videoWidth*k);cv.height=Math.round(v.videoHeight*k);q.drawImage(v,0,0,cv.width,cv.height);try{const s=await read(cv);if(s&&await lanCode(s))return}catch{}}
  LAN.scan=setTimeout(look,130)
 }
 look()
}

/* ---------- Drawing a QR code ---------- */
// Bytes, error level L, versions 1 to 20: enough for 858 characters
const QR_ECC=[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28],QR_BLK=[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8]
function qrMake(text){
 const data=new TextEncoder().encode(text),raw=v=>{let r=(16*v+128)*v+64;if(v>1){const a=Math.floor(v/7)+2;r-=(25*a-10)*a-55;if(v>6)r-=36}return r>>3}
 let v=1;const room=v=>raw(v)-QR_ECC[v-1]*QR_BLK[v-1];while(v<=20&&data.length+(v<10?2:3)>room(v))v++;if(v>20)throw Error('too long')
 // data
 const bits=[],put=(n,l)=>{for(let i=l-1;i>=0;i--)bits.push(n>>i&1)};put(4,4);put(data.length,v<10?8:16);for(const b of data)put(b,8)
 const cap=room(v)*8;put(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);for(let p=0xec;bits.length<cap;p^=0xec^0x11)put(p,8)
 const bytes=[];for(let i=0;i<bits.length;i+=8)bytes.push(bits.slice(i,i+8).reduce((a,b)=>a<<1|b,0))
 // error correction
 const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*0x11d;z^=(y>>>i&1)*x}return z},deg=QR_ECC[v-1],gen=Array(deg).fill(0);gen[deg-1]=1
 for(let i=0,root=1;i<deg;i++){for(let j=0;j<deg;j++){gen[j]=mul(gen[j],root);if(j+1<deg)gen[j]^=gen[j+1]}root=mul(root,2)}
 const nb=QR_BLK[v-1],all=raw(v),short=nb-all%nb,len=Math.floor(all/nb),blocks=[];let k=0
 for(let i=0;i<nb;i++){const d=bytes.slice(k,k+len-deg+(i<short?0:1));k+=d.length;const e=Array(deg).fill(0);for(const b of d){const f=b^e.shift();e.push(0);gen.forEach((c,j)=>e[j]^=mul(c,f))}if(i<short)d.push(null);blocks.push(d.concat(e))}
 const out=[];for(let i=0;i<blocks[0].length;i++)for(const b of blocks)if(b[i]!==null)out.push(b[i])
 // the grid
 const n=v*4+17,g=seq(n).map(()=>Array(n).fill(0)),fix=seq(n).map(()=>Array(n).fill(false)),set=(x,y,b)=>{g[y][x]=b?1:0;fix[y][x]=true}
 for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<n&&y>=0&&y<n)set(x,y,d!==2&&d!==4)}
 const al=[];if(v>1){const c=Math.floor(v/7)+2,step=Math.ceil((v*4+4)/(c*2-2))*2;for(let p=n-7;al.length<c-1;p-=step)al.unshift(p);al.unshift(6)}
 al.forEach((x,i)=>al.forEach((y,j)=>{if(!(i===0&&j===0||i===0&&j===al.length-1||i===al.length-1&&j===0))for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}))
 const format=mask=>{const d=1<<3|mask;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*0x537;const b=(d<<10|r)^0x5412,at=i=>b>>>i&1
  for(let i=0;i<=5;i++)set(8,i,at(i));set(8,7,at(6));set(8,8,at(7));set(7,8,at(8));for(let i=9;i<15;i++)set(14-i,8,at(i))
  for(let i=0;i<8;i++)set(n-1-i,8,at(i));for(let i=8;i<15;i++)set(8,n-15+i,at(i));set(8,n-8,1)}
 format(0)
 if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*0x1f25;const b=v<<12|r;for(let i=0;i<18;i++){const x=n-11+i%3,y=Math.floor(i/3);set(x,y,b>>>i&1);set(y,x,b>>>i&1)}}
 let i=0;for(let r=n-1;r>=1;r-=2){if(r===6)r=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=r-j,y=(r+1&2)===0?n-1-q:q;if(!fix[y][x]&&i<out.length*8){g[y][x]=out[i>>3]>>7-(i&7)&1;i++}}}
 // the calmest of the eight masks
 const M8=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2]
 const flip=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fix[y][x]&&M8[m](x,y)===0)g[y][x]^=1}
 const cost=()=>{let c=0,dark=0;for(let a=0;a<2;a++)for(let y=0;y<n;y++){let run=0,last=-1;for(let x=0;x<n;x++){const b=a?g[x][y]:g[y][x];if(b===last){run++;if(run===5)c+=3;else if(run>5)c++}else{run=1;last=b}if(!a)dark+=b}}
  for(let y=1;y<n;y++)for(let x=1;x<n;x++)if(g[y][x]===g[y-1][x]&&g[y][x]===g[y][x-1]&&g[y][x]===g[y-1][x-1])c+=3
  return c+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10}
 let best=0,low=1e9;for(let m=0;m<8;m++){flip(m);format(m);const c=cost();if(c<low){low=c;best=m}flip(m)}
 flip(best);format(best);return g
}
function qrDraw(cv,text){
 const g=qrMake(text),n=g.length+8,k=Math.max(2,Math.floor(cv.width/n));cv.width=cv.height=n*k;const q=cv.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,cv.width,cv.height);q.fillStyle='#000'
 g.forEach((r,y)=>r.forEach((b,x)=>{if(b)q.fillRect((x+4)*k,(y+4)*k,k,k)}))
}

/* ---------- The screens ---------- */
function lanSay(){const e=M.querySelector('.lan-say');if(e)e.textContent=LAN.err}
async function lanCopy(){try{await navigator.clipboard.writeText(LAN.code);toast('Code copied')}catch{toast('Copying is not possible here')}}
async function lanTyped(){const v=$('lanText')?.value||'';if(!await lanCode(v)&&!LAN.err){LAN.err='This is not a complete code.'}lanSay()}
function lanBack(){lanStop();LAN.err='';netDraw()}
function lanDraw(){
 const st=LAN.step,first=NET.host,show=st==='offer'||st==='answer'
 const head={busy:'Getting ready',offer:'Step 1 of 2',scan:LAN.want==='A'?'Step 2 of 2':'Step 1 of 2',answer:'Step 2 of 2',wait:'Connecting'}[st]
 const say={busy:'One moment',offer:'Let your friend scan this code',scan:LAN.want==='A'?'Now scan the answer on your friend’s screen':'Scan the code on your friend’s screen',answer:'Now let your friend scan this answer',wait:'The two devices are looking for each other'}[st]
 const next=st==='offer'?hbBtn('My friend shows an answer',"LAN.err='';LAN.want='A';LAN.step='scan';netDraw();lanScan()",'ember big'):st==='scan'&&LAN.want==='A'?hbBtn('Show my code again',"lanEye(false);LAN.step='offer';LAN.err='';netDraw()",'plain'):'<span></span>'
 const side=show?`<h2>${first?'On your friend’s device':'On your friend’s device'}</h2><ol>${first?'<li>Open Bramblebound, then Arena and Friend match.</li><li>Choose Without internet and Join.</li><li>Point the camera at this code.</li>':'<li>Press “My friend shows an answer”.</li><li>Point the camera at this code.</li><li>The room opens by itself on both devices.</li>'}</ol><button class="fg-btn plain sm" onclick="lanCopy()">Copy as text</button>`
  :st==='scan'?`<h2>No camera?</h2><p>Your friend can copy the code as text and send it to you.</p><label for="lanText">Code</label><input id="lanText" autocomplete="off" spellcheck="false" placeholder="Paste it here"><button class="fg-btn brass sm" onclick="lanTyped()">Use this code</button>`
  :'<div class="on-wait"><i></i><i></i><i></i></div>'
 show8(`<section class="forge duoset online lan" aria-label="Match without internet"><header class="dp-head"><h1>${head||'Without internet'}</h1><p>${say||''}</p></header><button class="fg-x" onclick="lanStop();arena()" aria-label="Close">×</button>
  <div class="lan-main ${show||st==='scan'?'':'only'}">${show?'<div class="lan-qr"><canvas width="430" height="430" role="img" aria-label="QR code"></canvas></div>':st==='scan'?'<div class="lan-eye"><video playsinline muted autoplay></video><i aria-hidden="true"></i></div>':''}<aside class="lan-side">${side}</aside></div>
  <p class="lan-say" role="status">${LAN.err}</p><div class="dp-go">${hbBtn('Cancel','lanBack()','plain')}<p>Both devices must be in the same Wi-Fi or hotspot. It works without internet.</p>${next}</div></section>`)
 if(show)qrDraw(M.querySelector('.lan-qr canvas'),lanUrl(LAN.code))
 const i=$('lanText');if(i)i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')lanTyped()}
}

/* ---------- Where 09-online.js listens ---------- */
{
 const core={netDraw,netLeave,netKeep}
 netDraw=function(){
  if(page!=='online'||B)return
  if(LAN.step&&!NET.peer)return lanDraw()
  // a direct line that is closed stays closed: back to the choice, a new one takes two new codes
  if(NET.lan&&!NET.live&&LAN.dc?.readyState!=='open'){lanStop();LAN.err='The direct connection has ended. Open a new match to play again.'}
  core.netDraw()
  if(NET.code){if(NET.lan){const h=M.querySelector('.dp-head h1');if(h)h.textContent='Direct match';M.querySelector('[onclick="netCopy()"]')?.remove()}return}
  const g=M.querySelector('.on-gate');if(!g)return
  g.insertAdjacentHTML('beforeend',`<article>${arSpr('hall',0,150)}<h2>Without internet</h2><p>In the same Wi-Fi or hotspot, straight from device to device.</p>${lanCan()?`<div class="lan-two">${hbBtn('Open','lanHost()','ember')}${hbBtn('Join','lanGuest()','brass')}</div>`:'<p>This browser cannot do that.</p>'}</article>`)
  if(!navigator.onLine)for(const a of [...g.children].slice(0,2)){a.classList.add('off');a.querySelectorAll('button,input').forEach(b=>b.disabled=true)}
  const s=M.querySelector('.on-say');if(s&&LAN.err)s.textContent=LAN.err
 }
 netLeave=function(...a){core.netLeave(...a);NET.lan=false}
 netKeep=function(){if(!NET.lan)core.netKeep()} // a direct line cannot be picked up again after a reload
}
// A code read by the phone's own camera app opens the game with it
function lanFromUrl(){
 const m=/^#lan=(.+)$/.exec(location.hash);if(!m)return
 try{history.replaceState(null,'',location.pathname)}catch{}
 const c=lanRead(m[1]);if(!c)return toast('This code is not complete')
 if(c.kind==='A'){ // the answer belongs to the tab that is waiting for it
  const b=new BroadcastChannel('bramble-lan');let done=false;b.onmessage=e=>{if(e.data==='got'){done=true;toast('Code handed over. Go back to your other game tab')}};b.postMessage(m[1])
  setTimeout(()=>{if(!done)toast('No game is waiting for this answer. Scan it inside the game');b.close()},1500);return
 }
 if(!S.born)return toast('Choose your class first, then scan the code again')
 if(B)return toast('Finish this fight first, then scan the code again')
 netOpen();LAN.want='O';lanCode(m[1])
}
if('BroadcastChannel' in window)new BroadcastChannel('bramble-lan').onmessage=function(e){if(typeof e.data==='string'&&e.data!=='got'&&NET.host&&LAN.pc&&(LAN.step==='offer'||LAN.step==='scan')){LAN.want='A';lanCode(e.data).then(ok=>{if(ok)this.postMessage('got')})}}
addEventListener('hashchange',lanFromUrl);setTimeout(lanFromUrl,900)
