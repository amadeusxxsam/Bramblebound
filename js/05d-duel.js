// Bramblebound 0.9 - The Duel (battle mode 11) and Your Replica (battle mode 12): fights against a hero steered by the game.
// Such a hero is a unit with its own u.kit {eq, job, classes, lv, skills, load, arrow, belt}. kitOf(u) and kitHas(u,n) in 05 read it, so every
// piece of gear, class and skill works for it exactly as it does for you. It never touches your save, your gear, your arrows or your potions.

const duelOn=()=>mode===11||mode===12||mode===14 // 14: friend match over the internet, see 09-online.js
const duelLabel=()=>mode===14?'Friend match':mode===12?'Your Replica':'Duel'
const DUEL_FEE=5,DUEL_WIN=10,DUEL_DAY=3,REPLICA_NEED=.9,DUEL_HP=3 // hero against hero would be over in two turns: both fight with triple health
// From turn 21 on every hit grows, faster and faster, so nobody can hide behind healing forever
const duelHeat=()=>{const n=Math.max(0,B.turn-20);return 1+.1*n+.01*n*n}
Object.assign(ARENA_MODES.find(m=>m.key==='duel'),{mode:11,say:'A rival with as many pieces of each rarity as you ever wore.'})
Object.assign(ARENA_MODES.find(m=>m.key==='replica'),{mode:12,say:'Your gear, your skills, your potions. Both have triple health. It moves first and turns strictly alternate, so delays and haste do nothing.'})

/* ---------- Making a rival ---------- */
const RIVAL_NAMES='Thistle|Ash|Pollen|Juniper|Flint|Hazel|Thorn|Bramwell|Saffron|Mica|Rook|Tansy|Alder|Nettle|Bristle|Sorrel|Cobb|Fennel|Quill|Umber|Wren|Yarrow|Drift|Marl'.split('|')
const rvPick=l=>l[Math.floor(rand()*l.length)]
const rvPower=s=>s[0]*8+s[1]*5+s[2]+s[3]*2+s[4]+s[5]+s[6]
const rvMix=l=>l.map(x=>[rand(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
// skills a computer hero cannot use well: its jumps, and a blast that needs minions
const RIVAL_SKIP=[6,10,70]
// Everything about a rival that has to be remembered between visits, small enough for the save
function rivalMake(){
 const job=Math.floor(rand()*6),classes=[job,...rvMix(seq(6).filter(n=>n!==job)).slice(0,Math.max(0,unlockedClasses().length-1))]
 const fits=c=>!c.classes||!c.classes.length||c.classes.some(n=>classes.includes(n))
 // gear: as many pieces of each rarity as your best set had, the weapon out of the better half
 const have=S.peak?.gear||[1,0,0,0,0],tiers=have.flatMap((n,t)=>Array(n).fill(t)).reverse()
 if(!tiers.length)tiers.push(0)
 const stock=(slot,t)=>ITEM_CATALOG.filter(c=>c.slot===(slot===10?9:slot)&&c.tier===t&&c.source!=='arena'&&fits(c))
 const eq=Array(12).fill(null),w=tiers.splice(Math.floor(rand()*Math.ceil(tiers.length/2)),1)[0]
 const put=(slot,t)=>{const c=rvPick(stock(slot,t));if(c)eq[slot]={id:c.id,u:0};return !!c}
 for(let t=w;t>=0&&!put(0,t);t--);
 const free=rvMix([1,2,3,4,5,6,8,9,10,11]);free.push(7)
 for(const t of tiers){const j=free.findIndex(s=>stock(s,t).length);if(j>=0)put(free.splice(j,1)[0],t)}
 // the same number of skills and ultimates, at the same ranks
 const rankOf=id=>S.skills[id]||1,mine=S.load.map(skillById).filter(Boolean),all=SKILLS.filter(k=>classes.includes(k.job)&&!RIVAL_SKIP.includes(k.id))
 const open=l=>{const o=l.filter(k=>k.reqLv<=S.lv);return rvMix(o.length?o:l.slice(0,2))},skills={},load=[]
 const learn=(from,theirs)=>{const r=theirs.map(k=>rankOf(k.id)).sort((a,b)=>b-a);for(const k of from.slice(0,r.length)){skills[k.id]=Math.min(k.maxRank,r.shift());if(k.kind!=='passive')load.push(k.id)}}
 const plain=open(all.filter(k=>k.kind!=='passive'&&k.kind!=='ultimate')),hits=k=>k.kind==='shot'||k.kind==='targeted'
 const first=plain.findIndex(hits);if(first>0)plain.unshift(plain.splice(first,1)[0]) // at least one skill that hurts
 learn(plain,mine.filter(k=>k.kind!=='ultimate'))
 learn(open(all.filter(k=>k.kind==='ultimate')),mine.filter(k=>k.kind==='ultimate'))
 learn(open(all.filter(k=>k.kind==='passive')),SKILLS.filter(k=>k.kind==='passive'&&S.skills[k.id]>0&&hasClass(k.job)))
 const r={name:rvPick(RIVAL_NAMES),job,classes,lv:S.lv,eq,skills,load,tone:1+Math.floor(rand()*6),key:rivalKey()}
 // enhancement ranks are raised one by one until its power is about your best ever
 const want=S.peak?.p||bpNow(),worn=eq.filter(Boolean)
 for(let n=0;n<150;n++){
  const p=rvPower(rivalStats(r));if(p>=want*.97)break
  const low=worn.filter(e=>e.u<12);if(!low.length)break
  rvPick(low).u++
 }
 return r
}
const rivalKey=()=>S.lv+'|'+(S.peak?.p||0)
// turns the remembered rival into the kit a unit carries; aspects are the ones you have awakened yourself
function rivalKit(r){
 const aspects=S.eq.map(id=>id>=0&&item(id)?.awaken).filter(Boolean)
 rivalInv=r.eq.map((e,slot)=>e&&{uid:RIVAL_UID+slot,itemId:e.id,u:e.u,gem:0,ref:0,ench:0,awaken:null}).filter(Boolean)
 rivalInv.filter(x=>x.u>=4).slice(0,aspects.length).forEach((x,i)=>x.awaken=aspects[i])
 return {eq:r.eq.map((e,slot)=>e?RIVAL_UID+slot:-1),job:r.job,classes:r.classes,lv:r.lv,skills:r.skills,load:r.load,arrow:getActiveArrowType().infinite?ARROW_BY_ID.arrow_bodkin:getActiveArrowType(),belt:rivalBelt(2,true)}
}
const rivalStats=r=>{const k=rivalKit(r);return stats(k.eq,k)}
// the potions on your own belt, no more than n of each
function rivalBelt(n,tonic){
 const l=(S.belt||[]).filter(id=>id&&DRINKS[CONS_BY_ID[id]?.effect]).map(id=>({id,n:Math.min(n,getCons(id))}))
 if(tonic&&!l.some(b=>b.id==='cons_heal_s'))l.unshift({id:'cons_heal_s',n})
 return l.filter(b=>b.n>0)
}
// A rival gives you two tries. A new one comes when you beat it, when you have grown, every twelve hours, or at once for tokens (dearer each time that day).
const RIVAL_FRESH=12*36e5,RIVAL_COST=[2,5,10],RIVAL_TRIES=2
const rivalCost=()=>RIVAL_COST[Math.min(RIVAL_COST.length-1,arState().buy.rival||0)]
const rivalWait=()=>Math.max(0,Math.min(RIVAL_FRESH,(arState().foe?.at||0)+RIVAL_FRESH-Date.now()))
const rivalTries=f=>Math.max(0,RIVAL_TRIES-(f?.lost||0))
function rivalNew(){const st=arState(),was=st.foe?.name;let f,n=0;do f=rivalMake();while(f.name===was&&++n<6);f.at=Date.now();f.lost=0;st.foe=f;save();return f}
function duelFoe(){
 const f=arState().foe;if(f&&!f.at)f.at=Date.now()
 return !f||!rivalWait()||f.key!==rivalKey()&&rivalTries(f)?rivalNew():f
}
function duelRefresh(){if(!pay(0,0,0,rivalCost()))return;arCount('rival');rivalNew();chime('coin');arena()}
const replicaKit=()=>({eq:S.eq.slice(),job:S.job,classes:unlockedClasses().slice(),lv:S.lv,skills:{...S.skills},load:S.load.slice(),arrow:getActiveArrowType(),belt:rivalBelt(3),mirror:true})
let rivalNow=null
function rivalUnit(i,x){
 const {name,kit,tone}=rivalNow,[atk,def,life,agi,sta,critChance,crit]=stats(kit.eq,kit),hp=life*DUEL_HP
 return {i,x,y:floorAt(x),name,dir:-1,npc:false,kit,boss:false,team:1,hp,max:hp,atk,def,agi,sta,critChance,crit,sp:sta,angle:40,power:60,rage:0,at:0,gear:{...appearance(kit.eq,kit.job),tone},size:.395,cd:{},hit:0,kick:0,moving:0,poison:0,shield:0,veil:0,revive:0}
}

/* ---------- The fight ---------- */
const replicaNeeds=()=>{const want=Math.ceil((S.peak?.p||0)*REPLICA_NEED),n=maxBattleSlots(S.lv);return [
 {ok:bpNow()>=want,say:`Power ${hbNum(want)}`,now:hbNum(bpNow()),go:'inventory()'},
 {ok:S.load.length>=n,say:`${n} battle skills`,now:S.load.length,go:'skills()'}]}
function duelStart(m,sure){
 if(!sure&&wornWarn(()=>duelStart(m,true)))return
 peakNote()
 if(m===11){
  if(!arLeft('duel',DUEL_DAY))return toast('No duels left today')
  const f=duelFoe();if(!rivalTries(f))return toast(`No tries left against ${f.name}`)
  if(!pay(0,0,0,DUEL_FEE))return
  arCount('duel');rivalNow={name:f.name,kit:rivalKit(f),tone:f.tone};save()
 }else{
  if(replicaNeeds().some(n=>!n.ok))return arena()
  rivalNow={name:'Replica',kit:replicaKit(),tone:0}
 }
 const b=Math.floor(rand()*(arTop()+1)),night=m===12||rand()<.3
 start(m,b*13+Math.floor(rand()*8))
 B.arenaBg=true;B.isNight=night;B.landIdx=night?9:8;B.props=[];B.weather=rvPick([0,1,1,2])
 for(let x=0;x<B.h.length;x++)B.h[x]=clamp(545+(B.h[x]-545)*.62,380,680)
 B.initial=B.h.slice();B.h0=B.h.slice();B.dirty=true;B.lo=0;B.hi=worldW()
 const [me,foe]=B.units;me.hp=me.max=me.max*DUEL_HP;me.x=Math.round(worldW()*.2);foe.x=Math.round(worldW()*.8);for(const u of B.units){u.y=floorAt(u.x);u.dir=u===me?1:-1}
 for(const x of B.minions||[]){x.x=clamp(x.owner.x+x.owner.dir*74,48,worldW()-48);x.y=floorAt(x.x)}
 arenaLayout();B.wind=0
 runBanner(m===12?'Face yourself':`${foe.name}, ${jobs()[foe.kit.job]}`,m===12?'Your replica moves first':'')
 controls()
}
function duelTurn(u){
 if(B.turn===21){runBanner('The sand burns','Every hit grows stronger each turn');chime('telegraph')}
 if(u.kit){u.kit.turn=null}
}
function duelCheck(){
 if(B.state==='end')return true
 const [me,foe]=B.units;if(me.hp>0&&foe.hp>0)return false
 duelEnd(foe.hp<=0);return true // both down at once: the rival is beaten
}

/* ---------- How it thinks ---------- */
const minionsOf=(u,kind)=>(B.minions||[]).filter(m=>m.owner===u&&m.hp>0&&(!kind||m.kind===kind)).length
const hurt=(u,n)=>u.hp<u.max*n
// Skills that do not end the turn: when is each of them worth using?
const RIVAL_FREE={
 7:u=>u.shield<8,9:u=>hurt(u,.72),19:u=>hurt(u,.6)||u.rage<60,21:u=>anyCd(u)&&u.sp>50,24:u=>u.shield<8,25:u=>!u.mirror,27:u=>u.shield<8||u.rage<70,28:u=>!(u.stoneDR>0),29:()=>true,
 36:u=>hurt(u,.7)||u.poison>0,37:u=>u.shield<8,39:u=>!u.revive&&hurt(u,.65),40:u=>hurt(u,.62),41:u=>hurt(u,.6),46:u=>minionsOf(u,'sprite')<2,51:u=>minionsOf(u,'kamikaze')<1,57:u=>minionsOf(u,'turret')<1,
 64:(u,v)=>!(v.frailty>0),66:u=>minionsOf(u,'husk')<2,67:u=>!u.mirror&&!(u.boneWard>0)
}
// Skills that end it: how good is each right now? A plain shot counts 1.
const RIVAL_HIT={
 0:()=>1.5,1:()=>1.5,3:(u,v)=>v.shield>0?2:1.35,4:()=>1.5,12:()=>1.5,13:()=>1.45,15:()=>1.2,18:(u,v)=>v.at>u.at?1.1:1.4,31:()=>1.4,42:(u,v)=>v.poison>0?1:1.6,43:u=>hurt(u,.7)?1.8:1.3,48:()=>1.6,49:()=>1.5,52:()=>1.6,54:()=>1.5,60:(u,v)=>v.wither>0?1.2:1.6,
 16:()=>1.5,22:()=>1.5,30:()=>1.4,33:()=>1.6,34:()=>1.5,45:u=>hurt(u,.7)?1.8:1.4,55:()=>1.5,58:(u,v)=>v.shield>10||v.rage>60?1.9:1.1,61:u=>hurt(u,.7)?1.9:1.4,63:()=>1.5,69:(u,v)=>v.atk>u.atk?1.6:1.2,
 5:()=>4,11:()=>4,17:()=>4,23:()=>4,35:()=>4,47:()=>4,53:()=>4,59:()=>4,65:(u,v)=>hurt(v,.45)?5:1.8,71:()=>4
}
// how a skill's shot flies, for the aim (see launch and the flight in step)
const rivalFlight=(id,r)=>id===3?{vx:1.26,ignoreWind:true}:id===54?{vx:1.26,vy:.82,grav:180,ignoreWind:true}:id===12?{vx:.94,vy:.94}:id===49&&r>=2?{grav:r>=3?55:260,ignoreWind:true}:{}
// Potions: when is each worth its bottle? One a turn, like you.
const RIVAL_DRINK={
 heal:u=>hurt(u,.48),sp:u=>u.sp<u.sta*.25,rage:u=>u.rage>=45&&u.rage<90,shield:u=>hurt(u,.7)&&u.shield<8,antidote:u=>u.poison>1||u.wither>0,purify:u=>u.poison>1||u.wither>0||u.frailty>0,
 crit:()=>rand()<.4,giant:u=>u.rage<100&&rand()<.4,vamp:u=>hurt(u,.7),thorn:()=>rand()<.4,calm:()=>Math.abs(B.wind)>55,swift:()=>mode===11&&rand()<.4,chrono:u=>Object.values(u.cd).filter(n=>n>1).length>1,phoenix:u=>hurt(u,.4)
}
const rivalCan=(u,id)=>{const sk=skillById(id);return sk&&!(u.cd[id]>0)&&(sk.rage?u.rage>=sk.rage:u.sp>=costSkill(id))}
const rivalReach=(u,v,id)=>{const g=skillRange(id,u.kit.skills[id]||1);return !g||Math.abs(v.x-u.x)<=g||skillById(id).target==='ground'&&Math.abs(v.x-u.x)<=g+60}
const rivalSay=(id,rage)=>{const sk=skillById(id);return id<0?{txt:rage?'🔥 RAGE SHOT':'⚔ ATTACK',col:rage?'#ff7a3a':'#ff9a76'}:sk.kind==='ultimate'?{txt:'⚡ '+sk.name.toUpperCase(),col:'#ff6838'}:{txt:'☄ '+sk.name.toUpperCase(),col:'#ffc454'}}
// Its first shot is a guess. Like you it corrects from shot to shot, and loses the range again when you move.
function rivalError(u,v){
 const k=u.kit;if(k.seen!==undefined&&Math.abs(k.seen-v.x)>70)k.shots=Math.max(0,(k.shots||0)-1.5)
 k.seen=v.x;const e=([380,290,200][S.ai]??290)*Math.max(.34,Math.pow(.72,k.shots||0));k.shots=(k.shots||0)+1
 return e
}
function rivalStep(u,dt){
 if(u._self){if(B.elapsed>.9)selfAct(u);return}
 const k=u.kit,v=nearFoe(u);if(!v)return
 const p=k.turn??={t:0,at:.6,free:0,fails:0};p.t+=dt
 if(B.aiIntent)B.aiIntent.t+=dt
 if(p.walk){
  const w=p.walk,gone=Math.abs(u.x-w.from)
  if(gone<w.len&&p.t<w.until&&!(u.snared>0)&&u.sp>4){u._want=w.dir*128*(isInSapZone(u.x)?.48:1);u.sp=Math.max(0,u.sp-dt*14);u.spSpentTurn=(u.spSpentTurn||0)+dt*14;u.dir=w.dir;u.moving=1;return}
  p.walk=null;u.dir=v.x>=u.x?1:-1;p.at=p.t+.3
 }
 if(p.aim){
  const f=clamp((p.t-p.aim.t0)/.55,0,1),e=f*f*(3-2*f);u.angle=Math.round(p.aim.a0+(p.aim.a1-p.aim.a0)*e);u.power=p.aim.p0+(p.aim.p1-p.aim.p0)*e
  if(p.t<p.aim.t0+.85)return
  const a=p.aim;p.aim=null;rivalFire(u,p,a.id,a.mark,a.y);return
 }
 if(p.t<p.at)return
 // 1. one potion
 if(!p.drank){
  p.drank=true
  const b=k.belt.find(b=>{const c=CONS_BY_ID[b.id];return b.n>0&&RIVAL_DRINK[c.effect]?.(u)&&!drinkBlock(u,c)})
  if(b){b.n--;drinkUp(u,CONS_BY_ID[b.id]);label(u,CONS_BY_ID[b.id].name,CONS_BY_ID[b.id].col);p.at=p.t+.8;controls();return}
 }
 // 2. up to two skills that do not end the turn; an ultimate always comes first
 if(p.free<2){
  const l=k.load.filter(id=>RIVAL_FREE[id]&&rivalCan(u,id)&&rivalReach(u,v,id)&&RIVAL_FREE[id](u,v)).sort((a,b)=>skillById(b).rage-skillById(a).rage)
  if(l.length&&(p.free===0||rand()<.5)){p.free++;const id=l[0];label(u,skillById(id).name,'#7cf2ff');rivalFire(u,p,id,v.x,null,true);p.at=p.t+.9;return}
  p.free=9
 }
 // 3. a few steps: out of anything that burns, back from an opponent too close, nearer to one too far
 if(!p.walked){
  p.walked=true;const d=Math.abs(v.x-u.x),away=u.x>=v.x?1:-1,hot=(B.zones||[]).find(z=>z.team!==u.team&&Math.abs(u.x-z.x)<=z.rad)||isInSapZone(u.x)
  const dir=hot?(hot.x!==undefined?(u.x>=hot.x?1:-1):away):d<230?away:d>1500?-away:rand()<.22?(rand()<.5?-1:1):0,to=u.x+dir*140
  if(dir&&u.sp>34&&!(u.snared>0)&&to>90&&to<worldW()-90&&(hot||Math.abs(to-v.x)>220)){p.walk={dir,from:u.x,len:hot?150:60+rand()*80,until:p.t+1.6};return}
 }
 // 4. the best blow it can pay for, with a little whim
 const rage=rageShotReady(u);let id=-1,top=(rage?2.6:1)*(.85+rand()*.3)
 if(p.fails<1)for(const n of k.load)if(RIVAL_HIT[n]&&rivalCan(u,n)&&rivalReach(u,v,n)){const s=RIVAL_HIT[n](u,v)*(.8+rand()*.4);if(s>top){top=s;id=n}}
 const sk=skillById(id),err=rivalError(u,v),shot=id<0||sk.kind==='shot';if(shot)pickPrey(u) // a plain shot may also go at one of your minions
 const [cx,cy]=unitCenter(v),was=[u.angle,u.power]
 if(shot){solveBallisticAi(u,u._prey||v,{err,...rivalFlight(id,k.skills[id]||1)})}else u.dir=v.x>=u.x?1:-1
 const off=(rand()-.5)*err*(sk?.target==='ground'?.6:0)
 p.aim={id,t0:p.t,a0:was[0],p0:was[1],a1:u.angle,p1:u.power,mark:clamp(cx+off,30,worldW()-30),y:cy+(rand()-.5)*err*.35};[u.angle,u.power]=was
 B.aiIntent={...rivalSay(id,rage),t:0};chime('telegraph')
}
function rivalFire(u,p,id,mark,y,free){
 B.chosen=id;B.hoverX=B.hoverY=null;if(id>=0&&skillById(id).kind!=='shot'){B.mark=mark;B.markY=y}
 launch()
 // nothing left the bow: next time a plain shot, and if even that is refused the turn passes on
 if(!free&&B&&B.state==='ready'&&actor()===u&&++p.fails>2){B.state='wait';B.elapsed=0;B.chosen=-1}
 else if(!free&&B&&B.state==='ready')p.at=p.t+.2
}

/* ---------- Prizes ---------- */
// The Replica's wheel, once a day. Skill points are on it, but never promised.
function replicaWheel(){
 const gold=goldPay(500+S.clears*12,25),shard=(v,w,col,big)=>({icon:'ui_mirror_shard',v,n:'×'+v,name:v+' Mirror Shard'+(v>1?'s':''),w,col,big,give(){S.shards=(S.shards||0)+v}})
 const point=(v,w)=>({icon:'ui_sp_star',v,n:'×'+v,name:v+' skill point'+(v>1?'s':''),w,col:'#d59a35',big:1,give(){S.sp+=v}})
 return [{icon:'ui_gold_coin',v:gold,n:hbNum(gold),name:hbNum(gold)+' gold',w:22,col:'#a63a33',give(){S.g+=gold}},shard(1,22,'#2f5f9a'),point(1,11),{icon:'whetstone',v:4,n:'×4',name:'4 '+MAT_BY_ID.whetstone.name+'s',w:14,col:'#1c6b66',give(){addMat('whetstone',4)}},
  shard(2,14,'#2f5f9a'),{icon:'ui_gems',v:5,n:'×5',name:'5 gems',w:10,col:'#5b3a86',give(){S.d+=5}},shard(3,4,'#d59a35',1),point(2,3)]
}
// One win in four brings home one or two of the rival's pieces, worn as they are
function duelLoot(foe){
 if(rand()>=.25)return []
 const l=foe.eq.filter(Boolean).map(e=>({...e,x:item(ITEM_BY_ID[e.id].cid)})).filter(e=>e.x.rar<4),out=[] // Astral gear never comes out of the arena
 for(let n=rand()<.3?2:1;n>0&&l.length;n--){
  const i=mkPick(l.map(e=>[6,5,3,2,1][e.x.rar]*(canEquipItem(e.x).ok?3:1))),e=l.splice(i,1)[0],u=Math.min(3,e.u),pct=.4+rand()*.6
  grantItem(e.id,{u,dur:Math.round(calcMaxDurability(e.x.rar,u)*pct)});out.push({id:e.id,name:e.x.name,tier:e.x.rar,pct:Math.round(pct*100)})
 }
 return out
}
function duelEnd(win){
 if(!duelOn()||!B||B.state==='end')return
 const m=mode,st=arState(),[me,foe]=B.units,base=Math.min(103,S.clears),pay={g:0,d:0,xp:0,a:0};let gear=[],wheel=null
 document.body.classList.remove('ult-cinema');B.state='end';B.champ=win?me:foe;B.finishAt=time;endTrial();$('toast').textContent='';G.querySelector('.ar-banner')?.remove()
 missions();if(B.dealt>0)questDid('damage',Math.round(B.dealt))
 pay.xp=Math.round((60+base*7.5)*(win?1:.15)*ARENA_XP)
 const first=m===12&&win&&!st.buy.replica
 if(win){
  S.daily++;S.weekly++;questDid('win');pay.g=goldPay((160+base*5)*(m===12&&!first?.5:1))
  if(m===11){pay.a=DUEL_WIN;gear=duelLoot(st.foe);st.beaten=(st.beaten||0)+1;st.foe=null}
  else{st.mirrored=(st.mirrored||0)+1;if(first){st.buy.replica=1;S.shards=(S.shards||0)+1;const list=replicaWheel(),i=mkPick(list.map(x=>x.w));list[i].give();wheel={list,i};questDid('spin')}}
 }
 if(m===11&&!win&&st.foe)st.foe.lost=(st.foe.lost||0)+1
 S.g+=pay.g;S.a+=pay.a;finalizeBattleDurability();peakNote();save();sound(win?380:260,.85,win?1350:90,.09)
 const who=win?me:foe
 const title=m===12?(win?'You beat yourself':'Your replica wins'):(win?`${foe.name} is beaten`:`${foe.name} wins`)
 const note=m===12?(first?'':win?'Today’s wheel was already yours. It turns again tomorrow.':'The wheel still waits for your first win today.'):win?(gear.length?`You take ${gear.length>1?'two pieces':'a piece'} of ${foe.name}’s gear.`:`${foe.name} kept every piece this time.`):rivalTries(st.foe)?`One try is left against ${foe.name}.`:`No tries are left against ${foe.name}. The next rival comes within twelve hours, or at once for ${rivalCost()} tokens.`
 arFinish({win,title,sub:wheel?'The first win today':win?'Well fought!':`After ${B.turn} turns`,look:who.gear,
  stats:[['ui_energy','Turns fought',B.turn],['ui_arena','Damage dealt',Math.round(B.dealt||0)],['ui_quests','Shots that hit',B.fired?Math.min(100,Math.round(B.hits/B.fired*100))+'%':'0%'],['cons_heal_s',win?'Health left':`${foe.name}’s health left`,Math.max(1,Math.round((win?me.hp/me.max:foe.hp/foe.max)*100))+'%']],
  purse:pay,coins:first?[['ui_mirror_shard',1,'Mirror Shard']]:[],loot:gear.map(l=>({...l,n:1,note:l.pct+'% durability'})),note,wheel})
 gainXp(pay.xp);save()
}
// A hero on a canvas, alive until the canvas is gone
function rivalPose(cv,look,{jump=false,x,y,k,dir=1}){
 if(!cv)return
 const q=cv.getContext('2d'),draw=()=>{q.clearRect(0,0,cv.width,cv.height);ant(q,x,y-(jump?Math.max(0,sin(time*4))*12:0),k,time,{...look,dir,show:true})},id=setInterval(()=>{if(!cv.isConnected)return clearInterval(id);draw()},33)
 draw()
}

/* ---------- The panels in the courtyard ---------- */
function duelPanel(m,shut){
 const pics=`<div class="ar-pic ar-meet" style="background-image:url(images/ui/arena/mode_${m.key}.jpg?v=atlas171)">`
 if(m.mode===11){
  const f=duelFoe(),kit=rivalKit(f),look={...appearance(kit.eq,kit.job),tone:f.tone},left=arLeft('duel',DUEL_DAY),p=rvPower(stats(kit.eq,kit));setTimeout(()=>rivalPose($('arFoe'),look,{x:120,y:226,k:.7,dir:1}))
  return `<aside class="ar-scroll wide">${shut}${pics}<canvas id="arFoe" width="240" height="250"></canvas></div><div class="ar-text"><h2>${f.name}</h2><p>Level ${f.lv} ${f.classes.map(n=>jobs()[n]).join(' and ')}, power <b>${hbNum(p)}</b>. Yours is <b>${hbNum(bpNow())}</b>.</p>
   <div class="ar-worn">${f.eq.map((e,i)=>{const c=e&&ITEM_BY_ID[e.id];return c?`<span style="--t:${colors[c.tier]}" title="${c.name}${e.u?' +'+e.u:''}, ${ITEM_TIERS[c.tier].name}">${_fIco(c.id,40)}${e.u?`<b>+${e.u}</b>`:''}</span>`:''}).join('')}</div>
   <div class="du-skills">${f.load.map(id=>`<span title="${skillById(id).name}">${rune(id,38)}</span>`).join('')}</div>
   <div class="du-next"><p>A new rival comes in <b data-rival>${arHms(rivalWait())}</b></p><button class="fg-btn plain" onclick="duelRefresh()" ${S.a<rivalCost()?'disabled':''} title="Dearer each time today: 2, 5, then 10 tokens">Find another ${arCoins(rivalCost())}</button></div></div>
   <div class="ar-go ar-deal"><p>${m.say} Both fight with triple health.</p><ul><li>${_fIco('ui_arena_token',30)}<span><b>${DUEL_WIN} tokens</b> for a win</span></li><li>${_fIco('ui_chest',30)}<span><b>1 win in 4</b> also brings home one or two of these pieces, worn, at up to +3</span></li></ul>
   <div class="du-tries"><span>${seq(RIVAL_TRIES).map(i=>`<i class="${i<rivalTries(f)?'on':''}"></i>`).join('')}${rivalTries(f)?`${rivalTries(f)} ${rivalTries(f)>1?'tries':'try'} against ${f.name}`:`${f.name} has beaten you twice`}</span><small>${left} of ${DUEL_DAY} duels today</small></div>${hbBtn(!left?'Come back tomorrow':!rivalTries(f)?'No tries left':`Fight ${arCoins(DUEL_FEE)}`,`duelStart(11)`,'ember big',!left||!rivalTries(f)||S.a<DUEL_FEE)}</div></aside>`
 }
 const need=replicaNeeds(),ok=need.every(n=>n.ok),have=S.shards||0,won=arState().buy.replica,look=appearance();setTimeout(()=>rivalPose($('arFoe'),look,{x:120,y:226,k:.7,dir:-1}))
 return `<aside class="ar-scroll wide">${shut}${pics}<canvas id="arFoe" class="glass" width="240" height="250"></canvas></div><div class="ar-text"><h2>${m.name}</h2><p>${m.say}</p>
   <div class="ar-needs">${need.map(n=>`<p class="${n.ok?'ok':''}"><i>${n.ok?'✓':'✗'}</i>${n.say}<small>you have ${n.now}</small>${n.ok?'':`<button class="plain" onclick="${n.go}">Change</button>`}</p>`).join('')}</div></div>
   <div class="ar-go ar-deal"><ul><li>${_fIco('ui_prize_pot',30)}<span>${won?'Today’s wheel is already yours. More wins bring gold and EXP.':'<b>First win each day:</b> a Mirror Shard and a turn of the wheel, maybe with skill points'}</span></li></ul>
   <div class="ar-shards" title="${have} Mirror Shards">${seq(10).map(i=>`<i class="${i<have?'on':''}">${_fIco('ui_mirror_shard',30)}</i>`).join('')}</div><p><span><b>${have}</b> Mirror Shard${have===1?'':'s'}</span><small>10 make one enhancement certain</small></p>${hbBtn('Fight','duelStart(12)','ember big',!ok)}</div></aside>`
}
