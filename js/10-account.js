// Bramblebound 0.9 - Accounts: sign in with Google, and the save goes along to every device. Has to come after 09-online.js (it uses NET_URL and NET_KEY).
//
// Nobody has to sign in. The save in the browser stays what the game plays with; the online copy follows a few seconds behind it.
// Every online save has a number, rev. A device remembers which rev it last agreed with (AC.meta) and what its own progress looked like then (mark).
//   same rev, progress changed here      -> write it online, but only if the online rev is still the same
//   other rev, nothing changed here      -> take the online one
//   other rev, and changed here as well  -> the player chooses, nothing is overwritten unasked
// A hero who has not begun yet never overwrites anything, except after "Reset to Lv.1".
// The table and its rules are in server/saves.sql: everybody can only reach their own rows.
//
// There are three places for heroes, with or without an account. The one being played is always 'bramble.v1', the others wait in 'bramble.hero.N'.
// Every place has its own rev and mark. Changing the hero writes this one away, puts the other in its place and starts the game again.

const AC_ON=false // becomes true when Google sign-in is set up in Supabase
const acShown=()=>/^http/.test(location.protocol)&&!!NET_URL&&(AC_ON||location.hostname==='localhost')
const AC_SES='bramble.auth',AC_SLOTS=3,AC_SLOT='bramble.slot',AC_HERO='bramble.hero.',AC_EXPECT='bramble.expect',AC_PKCE='bramble.pkce',AC_OLD='bramble.v1.before'
const acGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
const acSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const acSlot0=()=>clamp(Math.round(Number(acGet(AC_SLOT)))||1,1,AC_SLOTS),acMetaKey=(n=AC.slot)=>'bramble.cloud.'+n
const AC={ses:acGet(AC_SES),slot:acSlot0(),meta:acGet('bramble.cloud.'+acSlot0()),row:null,rows:null,state:'',ready:false,busy:null,frozen:false,wait:0,first:0,at:0,fails:0,ask:false}

/* ---------- What counts as progress ---------- */
// Energy, the day's quests and the settings change by themselves or do not matter: they never make two saves "different"
const AC_KEYS=['name','job','classes','reb','crests','lv','xp','g','d','a','o','fr','shards','clears','sp','skills','load','eq','inv','mats','cons','arrows','stars','forgeMastery','craftSkills','craftXp','blueprints','belt','paths','book','born']
const AC_DEVICE=['gfx','showFps','volume','fx','clock'] // these stay with the device
const acData=()=>duoReal?{...S,...duoReal}:S
function acMark(d=acData()){
 const s=JSON.stringify(AC_KEYS.map(k=>d[k]??null));let h=2166136261,g=5381
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=Math.imul(h^c,16777619);g=Math.imul(g,33)^c}
 return (h>>>0).toString(36)+(g>>>0).toString(36)+s.length
}
const acFresh=(d=acData())=>!d.born||d.lv<=1&&!d.xp&&!d.clears
const acInfo=(d=acData())=>({name:heroName(d.name),job:d.job|0,lv:d.lv|0,clears:d.clears|0,stars:Object.values(d.stars||{}).reduce((s,n)=>s+(+n||0),0)})
const acKeepMeta=m=>{AC.meta=m;acSet(acMetaKey(),m)}
// An online save was just put in place: this is what agreeing with it looks like
if(AC.meta&&AC.meta.mark===null)acKeepMeta({...AC.meta,mark:acMark()})

/* ---------- Signing in ---------- */
const acB64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const acHere=()=>location.origin+location.pathname
async function acSignIn(){
 try{
  save();const v=acB64(crypto.getRandomValues(new Uint8Array(48))),c=acB64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))
  if(!acSet(AC_PKCE,{v,at:Date.now()}))return toast('This browser does not let the game remember a sign-in')
  location.href=`${NET_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(acHere())}&code_challenge=${c}&code_challenge_method=s256&prompt=select_account`
 }catch{toast('Signing in is not possible in this browser')}
}
const acAsk=(path,body)=>fetch(NET_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:NET_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)})
function acKeep(j){
 const u=j.user||{},m=u.user_metadata||{}
 AC.ses={a:j.access_token,r:j.refresh_token,end:Date.now()+(j.expires_in||3600)*1000,id:u.id||AC.ses?.id,mail:u.email||AC.ses?.mail||'',name:String(m.full_name||m.name||AC.ses?.name||'').slice(0,40)}
 acSet(AC_SES,AC.ses)
}
// Google sends the player back with ?code=...
async function acReturn(){
 const q=new URLSearchParams(location.search),code=q.get('code'),err=q.get('error_description')||q.get('error'),p=acGet(AC_PKCE)
 if(!code&&!err)return false
 if(!p&&!err)return false
 acSet(AC_PKCE,null);try{history.replaceState(null,'',location.pathname)}catch{}
 if(err||Date.now()-p.at>9e5){toast('Signing in did not work. Please try again');return true}
 try{const r=await acAsk('token?grant_type=pkce',{auth_code:code,code_verifier:p.v});if(!r.ok)throw 0;acKeep(await r.json());toast('Signed in')}catch{toast('Signing in did not work. Please try again')}
 return true
}
class AcOffline extends Error{}
// A pass is good for an hour. Two tabs must not renew it at the same time, a used renewal is worth nothing.
async function acPass(force){
 const renew=async()=>{
  const now=acGet(AC_SES);if(!now){AC.ses=null;throw new AcOffline('out')}
  if(!force||now.a!==force)AC.ses=now
  if(AC.ses.end-Date.now()>6e4&&AC.ses.a!==force)return
  let r;try{r=await acAsk('token?grant_type=refresh_token',{refresh_token:AC.ses.r})}catch{throw new AcOffline()}
  if(r.ok)return acKeep(await r.json())
  if(r.status>=500||r.status===429)throw new AcOffline()
  acForget();toast('Please sign in again to keep saving online');throw new AcOffline('out')
 }
 if(!force&&AC.ses.end-Date.now()>6e4)return AC.ses.a
 await (navigator.locks?navigator.locks.request('bramble-auth',renew):renew());return AC.ses.a
}
async function acRest(method,query,body,extra={}){
 const go=async pass=>{try{return await fetch(NET_URL+'/rest/v1/saves'+query,{method,headers:{apikey:NET_KEY,Authorization:'Bearer '+pass,'Content-Type':'application/json',Prefer:'return=representation'},body:body&&JSON.stringify(body),...extra})}catch{throw new AcOffline()}}
 let pass=await acPass(),r=await go(pass);if(r.status===401)r=await go(await acPass(pass))
 if(r.status>=500||r.status===429||r.status===401)throw new AcOffline()
 if(!r.ok&&r.status!==409)throw Error('saves '+r.status+' '+(await r.text()).slice(0,200))
 return r.status===409?null:r.json()
}
function acForget(){AC.ses=null;AC.row=AC.rows=null;for(let n=1;n<=AC_SLOTS;n++)acSet(acMetaKey(n),null);AC.ready=false;AC.ask=false;AC.state='';clearTimeout(AC.wait);AC.wait=0;acSet(AC_SES,null);acKeepMeta(null)}
async function acSignOut(){
 const pass=AC.ses?.a
 if(AC.ready&&AC.meta&&acMark()!==AC.meta.mark){try{await acSync()}catch{}if(AC.ask)return acScreen()}
 acForget();if(pass)fetch(NET_URL+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:NET_KEY,Authorization:'Bearer '+pass}}).catch(()=>{})
 toast('Signed out. Your progress stays on this device');if(page==='account')account()
}

/* ---------- Bringing the two saves together ---------- */
const acAll=()=>'?user_id=eq.'+encodeURIComponent(AC.ses.id),acMine=(n=AC.slot)=>acAll()+'&slot=eq.'+n
function acStatus(s){AC.state=s;if(page==='account')account()}
function acSync(){return AC.busy??=acSyncNow().then(()=>{AC.fails=0},e=>{
  if(!(e instanceof AcOffline))console.error('[Bramblebound account]',e)
  if(AC.ses){AC.fails++;acStatus('off');acLater(Math.min(3e5,15e3*AC.fails))}
 }).finally(()=>{AC.busy=null})}
async function acSyncNow(){
 if(!AC.ses||AC.frozen||AC.ask)return
 acStatus('busy');clearTimeout(AC.wait);AC.wait=0;AC.first=0
 AC.rows=await acRest('GET',acAll()+'&select=slot,rev,info,updated_at')
 const row=AC.rows.find(r=>r.slot===AC.slot)||null,m=AC.meta?.uid===AC.ses.id?AC.meta:null,fresh=acFresh()&&!m?.reset
 AC.row=row
 // A new device and an account with several heroes: ask who shall go on
 if(fresh&&!m&&!AC.expect&&!AC.asked&&AC.rows.length&&(AC.rows.length>1||!row)&&!acHeroLocal().some(Boolean)){AC.asked=true;AC.ready=true;acStatus('ok');if(!B&&(page===''||page==='birth'))heroScreen();return}
 await acMain(row,m,fresh)
 if(AC.state==='ok'&&!AC.frozen)await acOthers()
}
// Heroes waiting in their places here that are not online yet, or went on while there was no connection. A newer online one is sorted out when it is played.
async function acOthers(){
 for(let n=1;n<=AC_SLOTS;n++){
  const d=n!==AC.slot&&acGet(AC_HERO+n);if(!d||acFresh(d))continue
  const r=AC.rows.find(r=>r.slot===n),m=acGet(acMetaKey(n)),mark=acMark(d);let out=null
  if(!r&&!m)out=await acRest('POST','?select=slot,rev,info,updated_at',{user_id:AC.ses.id,slot:n,data:d,info:acInfo(d),rev:1})
  else if(r&&m?.uid===AC.ses.id&&m.rev===r.rev&&m.mark&&m.mark!==mark)out=await acRest('PATCH',acMine(n)+'&rev=eq.'+r.rev+'&select=slot,rev,info,updated_at',{data:d,info:acInfo(d),rev:r.rev+1})
  if(out?.length){acSet(acMetaKey(n),{uid:AC.ses.id,rev:out[0].rev,mark});AC.rows=AC.rows.filter(x=>x.slot!==n).concat(out)}
 }
}
async function acMain(row,m,fresh){
 if(!row){
  if(fresh){AC.ready=true;return acStatus('ok')} // nothing worth keeping yet on either side
  const mark=acMark(),d=acData(),r=await acRest('POST','?select=rev,updated_at',{user_id:AC.ses.id,slot:AC.slot,data:d,info:acInfo(d),rev:1})
  if(!r)return acSyncNow() // another device was first
  return acDone(r[0],mark)
 }
 if(m&&m.rev===row.rev){
  if(fresh)return acTake(row) // this device lost its save
  if(acMark()===m.mark){AC.at=Date.parse(row.updated_at);AC.ready=true;return acStatus('ok')}
  return acPush(row.rev)
 }
 if(fresh||m&&acMark()===m.mark)return acTake(row)
 AC.ask=true;AC.ready=false;acStatus('ask');acMaybe()
}
function acDone(r,mark){acKeepMeta({uid:AC.ses.id,rev:r.rev,mark});AC.at=Date.parse(r.updated_at);AC.ready=true;acStatus('ok');if(acMark()!==mark)acSoon()}
async function acPush(rev,extra){
 const mark=acMark(),d=acData(),r=await acRest('PATCH',acMine()+'&rev=eq.'+rev+'&select=rev,updated_at',{data:d,info:acInfo(d),rev:rev+1},extra)
 if(!r?.length)return acSyncNow() // somebody else has saved meanwhile
 acDone(r[0],mark)
}
// The online save comes to this device. What was here is kept once more under AC_OLD.
async function acTake(row){
 if(B||page==='online'){AC.ready=false;AC.row=row;return acStatus('later')} // not in the middle of a fight; home() asks again
 const r=(await acRest('GET',acMine()+'&select=rev,data'))[0],d=r?.data
 if(!d||!Array.isArray(d.eq)||d.eq.length!==12||!Array.isArray(d.load)||!(d.lv>=1))throw Error('the online save cannot be read')
 if(B||page==='online'){AC.ready=false;return acStatus('later')}
 for(const k of AC_DEVICE)if(S[k]!==undefined)d[k]=S[k];else delete d[k]
 AC.frozen=true
 try{const old=localStorage.getItem('bramble.v1');if(old&&!acFresh())try{localStorage.setItem(AC_OLD,old)}catch{}localStorage.setItem('bramble.v1',JSON.stringify(d))}catch{AC.frozen=false;throw Error('no room in this browser')}
 acKeepMeta({uid:AC.ses.id,rev:r.rev,mark:null});location.reload()
}
function acLater(ms){clearTimeout(AC.wait);AC.wait=setTimeout(()=>{AC.wait=0;acSync()},ms)}
// Six seconds after the last change, but at least twice a minute while things keep changing
function acSoon(){
 if(!AC.ses||!AC.ready||AC.frozen||AC.ask||AC.fails)return
 const t=Date.now();AC.first||=t;acLater(Math.max(500,Math.min(6000,AC.first+3e4-t)))
}
{
 const core={save,home,birthScreen}
 save=function(){if(AC.frozen)return;core.save();if(AC.ses&&AC.ready&&AC.meta&&!AC.wait&&acMark()!==AC.meta.mark||AC.ses&&AC.ready&&!AC.meta&&!acFresh())acSoon();else if(AC.wait&&AC.first)acSoon()}
 home=function(...a){const out=core.home.apply(this,a);if(AC.ask)acMaybe();else if(AC.state==='later')acSync();return out}
 birthScreen=function(again){core.birthScreen(again);if(!again)acHave()}
}
// The very first screen of the game may already be open when this file arrives, so it is also called at the end
function acHave(){
 if(M.querySelector('.ac-have'))return
 if(acHeroLocal().some(Boolean)||AC.ses&&AC.rows?.length)return M.querySelector('.birth')?.insertAdjacentHTML('beforeend','<button class="fg-btn plain ac-have" onclick="heroScreen()">Back to my heroes</button>')
 if(!acShown()||AC.ses)return
 M.querySelector('.birth')?.insertAdjacentHTML('beforeend','<button class="fg-btn plain ac-have" onclick="acSignIn()">I already have a hero. Sign in</button>')
}
document.addEventListener('visibilitychange',()=>{
 if(!AC.ses||AC.frozen||AC.ask)return
 if(!document.hidden){if(Date.now()-(AC.seen||0)>6e4&&!B)acSync();return}
 AC.seen=Date.now()
 // the page may be gone in a moment: a small save can still be sent on the way out
 if(AC.ready&&AC.meta&&!AC.busy&&acMark()!==AC.meta.mark){const small=JSON.stringify(acData()).length<55000;AC.busy=acPush(AC.meta.rev,small?{keepalive:true}:{}).catch(()=>{}).finally(()=>{AC.busy=null})}
})
addEventListener('online',()=>{if(AC.ses&&AC.fails)acSync()})
// Another tab of this browser has saved: both share one save, so the last word about the rev is in the storage
addEventListener('storage',e=>{if(e.key===acMetaKey())AC.meta=acGet(acMetaKey());if(e.key===AC_SLOT&&acSlot0()!==AC.slot){AC.frozen=true;location.reload()}if(e.key===AC_SES){AC.ses=acGet(AC_SES);if(!AC.ses)AC.ready=false}})

// "Reset to Lv.1" in the village
function gameReset(){
 if(AC.ses&&AC.meta){acKeepMeta({...AC.meta,reset:true})}
 AC.frozen=true;try{localStorage.removeItem('bramble.v1')}catch{}location.reload()
}

/* ---------- Which save? ---------- */
function acMaybe(){if(AC.ask&&!B&&(page===''||page==='account'||page==='birth'))acScreen()}
const acWhen=t=>{const s=(Date.now()-t)/1000;return s<90?'just now':s<5400?Math.round(s/60)+' minutes ago':s<129600?Math.round(s/3600)+' hours ago':new Date(t).toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'})}
function acCard(i,where,when,fn,label){
 const job=clamp(i.job|0,0,5),n=v=>hbNum(Math.max(0,+v||0))
 return `<section class="dp-side ac-card" style="--cls:${CLASS_ACCENTS[job]}"><header><div><small>${where}</small><h2>${heroName(i.name)}</h2></div>${classEmblem(job,62)}</header>
  <dl><dt>Class</dt><dd>${CLASSES[job].name}</dd><dt>Level</dt><dd>${n(i.lv)}</dd><dt>Stages cleared</dt><dd>${n(i.clears)} of 104</dd><dt>Stars</dt><dd>${n(i.stars)}</dd><dt>Last saved</dt><dd>${when}</dd></dl>${hbBtn(label,fn,'ember big')}</section>`
}
function acScreen(){
 if(!AC.row||B)return
 page='saves';keys={}
 show8(`<section class="forge duoset ac-pick" role="dialog" aria-label="Choose a save"><header class="dp-head"><h1>Which hero do you want to keep?</h1><p>This device and your account have different progress in the same place.</p></header>
  ${acCard(AC.row.info||{},'Online, in your account',acWhen(Date.parse(AC.row.updated_at)),"acChoose('online')",'Play this one')}${acCard(acInfo(),'On this device','just now',"acChoose('here')",'Play this one')}
  <div class="dp-go">${hbBtn('Decide later',"acChoose('later')",'plain')}<p>Until you choose, nothing is saved online and nothing is lost.</p>${acFree()?hbBtn('Keep both',"acChoose('both')",'brass big'):'<span></span>'}</div></section>`)
}
function acChoose(w){
 if(w==='later'){AC.ask=false;AC.ready=false;acStatus('undecided');page='';return home()}
 if(w==='both'){ // this device's hero moves to a free place, the online one stays where it is
  const n=acFree();if(!n)return
  AC.frozen=true;acSet(acMetaKey(),null);acSet(acMetaKey(n),null);acSet(AC_SLOT,n);return location.reload()
 }
 const online=w==='online',i=online?acInfo():AC.row.info||{}
 gameConfirm(online?'Take the online save':'Keep this device’s save',`${heroName(i.name)}, level ${i.lv|0}, will be replaced. Are you sure?`,async()=>{
  AC.ask=false;page='';M.innerHTML=''
  try{
   if(online)await acTake(AC.row);else{await acPush(AC.row.rev);toast('Saved online');home()}
   if(AC.ask)acMaybe()
  }catch{AC.ask=true;toast('No connection. Please try again');acScreen()}
 },'Yes, replace it',true)
}

/* ---------- Three places for heroes ---------- */
const acHeroLocal=()=>seq(AC_SLOTS).map(i=>i+1===AC.slot?(S.born?acData():null):acGet(AC_HERO+(i+1)))
const acHeroRow=n=>AC.ses&&AC.rows?.find(r=>r.slot===n)||null
// The first place that is empty here and online
function acFree(){const l=acHeroLocal();return seq(AC_SLOTS).map(i=>i+1).find(n=>n!==AC.slot&&!l[n-1]&&!acHeroRow(n))||0}
function heroScreen(){
 if(B)return
 page='heroes';keys={};const l=acHeroLocal()
 const card=n=>{
  const now=n===AC.slot,d=l[n-1],row=acHeroRow(n),i=d?acInfo(d):row?.info
  if(!i)return `<section class="dp-side ac-card none" style="--cls:#a98c5c"><h2>Free place</h2><p>Another class, another story.</p>${hbBtn('New hero',`heroSwitch(${n})`,'brass big')}</section>`
  const job=clamp(i.job|0,0,5)
  return `<section class="dp-side ac-card ${now&&d?'on':''}" style="--cls:${CLASS_ACCENTS[job]}"><header><div><small>${now&&d?'You are playing':d?AC.ses&&!row?'Only on this device':'Waiting for you':'Online'}</small><h2>${heroName(i.name)}</h2></div>${classEmblem(job,56)}</header>
   <dl><dt>Class</dt><dd>${CLASSES[job].name}</dd><dt>Level</dt><dd>${hbNum(i.lv|0)}</dd><dt>Stages</dt><dd>${i.clears|0} of 104</dd><dt>Stars</dt><dd>${i.stars|0}</dd></dl>
   ${hbBtn(now&&d?'Go on':'Play',`heroSwitch(${n})`,'ember big')}${now?'':`<button class="ac-del" onclick="heroDelete(${n})">Delete this hero</button>`}</section>`
 }
 show8(`<section class="forge duoset ac-heroes" role="dialog" aria-label="Your heroes"><header class="dp-head"><h1>Your heroes</h1><p>Up to three, each with a story of its own</p></header>${!S.born&&!l.some(Boolean)?'':'<button class="fg-x" onclick="heroClose()" aria-label="Close">×</button>'}<div class="ac-row">${[1,2,3].map(card).join('')}</div></section>`)
}
function heroClose(){page='';home()}
async function heroSwitch(n){
 if(B||AC.frozen)return
 const mine=!!S.born,next=acGet(AC_HERO+n),row=acHeroRow(n)
 if(next)for(const k of AC_DEVICE)if(S[k]!==undefined)next[k]=S[k]
 if(n===AC.slot){if(mine||!row)return heroClose();try{return await acTake(row)}catch{return toast('No connection. Please try again')}}
 if(!next&&row&&!navigator.onLine)return toast('This hero is online only. Connect to the internet once to bring it here')
 save();if(AC.ses&&AC.ready&&AC.meta&&acMark()!==AC.meta.mark)await Promise.race([acSync(),new Promise(r=>setTimeout(r,4000))]).catch(()=>{})
 if(AC.ask)return acScreen()
 if(AC.frozen)return
 try{
  if(mine)localStorage.setItem(AC_HERO+AC.slot,JSON.stringify(acData()));else localStorage.removeItem(AC_HERO+AC.slot)
  if(next)localStorage.setItem('bramble.v1',JSON.stringify(next));else localStorage.removeItem('bramble.v1')
 }catch{try{localStorage.removeItem(AC_HERO+AC.slot);save()}catch{}return toast('There is no room left in this browser')}
 { // a hero nobody has touched since its last online save stays "unchanged", also after loading has tidied it up
  const o=acGet(acMetaKey(n));if(o?.mark&&next&&acMark(next)===o.mark)acSet(acMetaKey(n),{...o,mark:null})
 }
 AC.frozen=true;acSet(AC_HERO+n,null);acSet(AC_EXPECT,{n,fetch:!next&&!!row});acSet(AC_SLOT,n);location.reload()
}
function heroDelete(n){
 const d=acHeroLocal()[n-1],row=acHeroRow(n),i=d?acInfo(d):row?.info;if(!i||n===AC.slot)return
 gameConfirm('Delete this hero',`${heroName(i.name)}, level ${i.lv|0}, is gone for good${AC.ses?', here and online':''}. Are you sure?`,async()=>{
  if(AC.ses){try{await acRest('DELETE',acMine(n)+'&select=rev');AC.rows=(AC.rows||[]).filter(r=>r.slot!==n)}catch{return toast('You need a connection to delete a hero that is saved online')}}
  acSet(AC_HERO+n,null);acSet(acMetaKey(n),null);toast('Hero deleted');heroScreen()
 },'Delete it',true)
}

/* ---------- The account page ---------- */
const AC_G='<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.500 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>'
const acSafe=s=>String(s||'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
function acLine(){
 return {busy:'Saving…',ok:AC.row||AC.at?`Saved online ${AC.at?acWhen(AC.at):''}`:'Your progress will be saved online from your first fight on',off:'No connection. Your progress is safe on this device and goes online later',ask:'Waiting for you to choose a save',undecided:'Not saving online until you choose which hero to keep',later:'Your newer online save arrives after this fight'}[AC.state]||'Checking your online save…'
}
function account(){
 page='account'
 const body=!AC.ses?`<div class="stack ac-page"><p class="ac-lead">Sign in and your hero comes along: play on your phone, go on at your computer.</p><button class="ac-google" onclick="acSignIn()">${AC_G}<span>Sign in with Google</span></button><ul><li>Your progress on this device stays and is saved to your account.</li><li>You can always play on without an account.</li><li>Stored with your save: your name, email address and profile picture link from Google.</li></ul></div>`
  :`<div class="stack ac-page"><div class="box ac-who"><b>${acSafe(AC.ses.name||'Signed in')}</b><span>${acSafe(AC.ses.mail)}</span></div><p class="ac-lead" role="status">${acLine()}</p><div class="flex center">${AC.state==='undecided'?btn('Choose a save','AC.ask=true;acScreen()','green'):btn('Save now','acNow()','green',AC.state==='busy')}${btn('Heroes','heroScreen()')}${btn('Sign out','acSignOut()')}</div><button class="ac-del" onclick="acDelete()">Delete my online saves</button></div>`
 modal('Account',body,true,'settings()')
}
async function acNow(){if(AC.state==='undecided')return;if(!AC.busy)save();await acSync();if(AC.state==='ok')toast('Saved online')}
function acDelete(){
 gameConfirm('Delete online saves','All your heroes are deleted online for good and you are signed out. The heroes on this device stay.',async()=>{
  try{await acRest('DELETE',acAll()+'&select=rev');const p=AC.ses?.a;acForget();if(p)fetch(NET_URL+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:NET_KEY,Authorization:'Bearer '+p}}).catch(()=>{});toast('Online saves deleted')}catch{toast('No connection. Please try again')}
  account()
 },'Delete it',true)
}

/* ---------- Beginning ---------- */
if(page==='birth'&&!biAgain)acHave()
AC.expect=acGet(AC_EXPECT);acSet(AC_EXPECT,null)
if(acShown())(async()=>{
 if(AC.expect)AC.asked=true
 if(AC.expect?.fetch&&AC.ses&&page==='birth')M.innerHTML='<section class="forge duoset ac-heroes" role="status"><header class="dp-head"><h1>Fetching your hero</h1><p>One moment</p></header></section>'
 const back=await acReturn()
 if(AC.ses)await acSync()
 if(AC.expect&&!AC.frozen){const want=AC.expect.fetch;AC.expect=null;if(want&&acFresh()){toast('No connection. This hero could not be fetched');heroScreen()}} if(back&&page==='birth'&&AC.ses&&!AC.row)M.querySelector('.ac-have')?.remove()
 if(back&&!B&&page===''&&AC.ses&&!AC.ask)account()
})()
