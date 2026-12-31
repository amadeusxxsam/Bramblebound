// Bramblebound 0.9 - Quests. Four tasks a day, four a week and five long roads that never run out.
// Something happens in the game: questDid('win'). It is counted for the day (S.qs.d), the week (S.qs.w) and for good (S.qs.a).
// What was collected is remembered in S.claims: d<day> and w<week> for the two old victory quests, d<day>:<key> for the rest.

const Q_DAY=()=>Math.floor(Date.now()/864e5),Q_WEEK=()=>Math.floor((Q_DAY()+3)/7)
// what: the thing that is counted. go: the screen where it can be done.
const Q_TASKS={
 win:{icon:'ui_arena',name:n=>`Win ${n} battles`,go:'mapOpen()'},
 craft:{icon:'ui_durability_anvil',name:n=>n>1?`Craft or improve ${n} things`:'Craft or improve something',go:'upgradeBench()'},
 spin:{icon:'wild_clover',name:n=>n>1?`Turn the lucky wheel ${n} times`:'Turn the lucky wheel',go:'inventory(1,6)'},
 chest:{icon:'ui_chest',name:n=>n>1?`Open ${n} chests`:'Open a chest',go:'inventory(1,7)'},
 star:{icon:'ui_sp_star',name:n=>n>1?`Win ${n} battles on the map with all 3 stars`:'Win a battle on the map with all 3 stars',go:'mapOpen()'},
 skill:{icon:'ui_skills',name:n=>`Use ${n} skills in battle`,go:'mapOpen()'},
 damage:{icon:'ui_stamina',name:n=>`Deal ${hbNum(n)} damage`,go:'mapOpen()'},
 buy:{icon:'ui_market',name:n=>n>1?`Buy ${n} things at the Market`:'Buy something at the Market',go:'inventory(1)'},
 boss:{icon:'ui_bestiary',name:n=>n>1?`Defeat ${n} bosses`:'Defeat a boss',go:'mapOpen()'}
}
// xp: the more a task asks of you, the more it teaches. Quick errands give least, fighting and bosses most.
const Q_DAILY=[['craft',1,{g:120,d:1,xp:60}],['spin',1,{g:100,d:1,xp:30}],['chest',1,{g:150,d:1,xp:40}],['star',1,{g:150,d:2,xp:120}],['skill',6,{g:120,d:1,xp:70}],['damage',1500,{g:140,d:1,xp:90}],['buy',1,{g:100,d:1,xp:30}]]
const Q_WEEKLY=[['win',10,{g:550,d:3,xp:600}],['boss',2,{g:400,d:3,xp:500}],['craft',8,{g:350,cons_repair_kit:1,xp:350}],['spin',5,{g:300,cons_heal_s:3,xp:200}]]
const Q_ALL={day:{d:5,cons_heal_s:2,xp:150},week:{d:15,a:4,xp:800}}
// Long roads: a step at a time. n: how far you are. The first keys (m1, m2, m3) are the ones older saves already hold.
const Q_ROADS=[
 {icon:'ui_map',name:'Explorer',say:n=>n>1?`Clear ${n} stages`:'Clear your first stage',n:()=>S.clears,go:'mapOpen()',steps:[[1,'m1',{g:300,d:3,xp:100}],[20,'m3',{g:1500,d:3,xp:800}],[50,'m5',{g:3000,d:9,xp:2000}],[104,'m6',{g:8000,d:30,xp:6000}]]},
 {icon:'ui_bag',name:'Collector',say:n=>`Own ${n} pieces of gear`,n:()=>S.bag.length,go:'inventory(1)',steps:[[10,'m2',{g:800,d:3,xp:300}],[25,'m7',{g:1500,d:6,xp:700}],[50,'m8',{g:3000,d:12,xp:1500}]]},
 {icon:'ui_awaken_star',name:'Star hunter',say:n=>`Earn ${n} stars on the map`,n:()=>Object.values(S.stars||{}).reduce((a,b)=>a+b,0),go:'mapOpen()',steps:[[15,'m9',{g:600,d:3,xp:500}],[60,'m10',{g:2000,d:9,xp:1500}],[150,'m11',{g:5000,d:18,xp:4000}],[300,'m12',{g:9000,d:36,xp:8000}]]},
 {icon:'ui_profile',name:'Veteran',say:n=>`Reach level ${n}`,n:()=>S.lv,go:'mapOpen()',steps:[[10,'m13',{g:500,d:3,xp:300}],[50,'m14',{g:1500,d:9,xp:2000}],[100,'m15',{g:3000,d:15,xp:4000}],[150,'m16',{g:6000,d:24,xp:6000}]]},
 {icon:'ui_forge',name:'Master smith',say:n=>`Craft or improve ${n} things`,n:()=>qState().a.craft||0,go:'upgradeBench()',steps:[[10,'m17',{g:500,whetstone:4,xp:300}],[50,'m18',{g:1500,ward_scroll:3,xp:1200}],[150,'m19',{g:4000,astral_core:2,xp:3500}]]}
]
const qState=()=>S.qs??={d:{},w:{},a:{}}
// A new day or week starts its counts afresh
function missions(){
 const d=Q_DAY(),w=Q_WEEK(),q=qState()
 if(S.day!=d){S.daily=0;S.day=String(d);q.d={};for(const k in S.claims)if(/^d\d/.test(k)&&!k.startsWith('d'+d))delete S.claims[k]}
 if(S.week!=w){S.weekly=0;S.week=String(w);q.w={};for(const k in S.claims)if(/^w\d/.test(k)&&!k.startsWith('w'+w))delete S.claims[k]}
}
function questDid(k,n=1){if(B?.training)return;missions();const q=qState();for(const t of ['d','w','a'])q[t][k]=(q[t][k]||0)+n}
// Today's four: the victories and three others that change every day
function qToday(){
 const d=Q_DAY(),q=qState(),pool=Q_DAILY.map((t,i)=>[((d*7919+i*104729)>>>0)%997,t]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1])
 return [['win',2,{g:120,d:3,xp:100}],...pool].map(([k,goal,give],i)=>qMake(k,goal,give,'d'+d+(i?':'+k:''),i?q.d[k]:S.daily))
}
const qWeek=()=>Q_WEEKLY.map(([k,goal,give],i)=>qMake(k,goal,give,'w'+Q_WEEK()+(i?':'+k:''),i?qState().w[k]:S.weekly))
const qLess=give=>give.g?{...give,g:goldPay(give.g,5)}:give
const qMake=(k,goal,give,key,n)=>({key,icon:Q_TASKS[k].icon,name:Q_TASKS[k].name(goal),go:Q_TASKS[k].go,goal,give:qLess(give),n:Math.min(goal,Math.floor(n||0)),done:!!S.claims[key]})
const qRoads=()=>Q_ROADS.map(r=>{const at=r.steps.findIndex(s=>!S.claims[s[1]]),i=at<0?r.steps.length-1:at,[goal,key,give]=r.steps[i],n=r.n();return {key,icon:r.icon,name:r.name,line:r.say(goal),go:r.go,goal,give:qLess(give),n:Math.min(goal,n),done:at<0,step:at<0?r.steps.length:at,of:r.steps.length}})
// the extra reward for finishing the whole list
const qBonus=(list,k)=>({key:(k==='day'?'d'+Q_DAY():'w'+Q_WEEK())+':all',give:Q_ALL[k],goal:list.length,n:list.filter(q=>q.done).length,done:!!S.claims[(k==='day'?'d'+Q_DAY():'w'+Q_WEEK())+':all']})
const qFit=q=>!q.done&&q.n>=q.goal
function qEverything(){missions();const a=qToday(),b=qWeek();return [...a,qBonus(a,'day'),...b,qBonus(b,'week'),...qRoads()]}
const questsReady=()=>qEverything().filter(qFit)

const Q_COINS={g:['ui_gold_coin','gold'],d:['ui_gems','gems'],a:['ui_arena_token','arena tokens'],xp:['ui_sp_star','EXP']}
const qGift=give=>Object.entries(give).map(([k,n])=>`<span class="q-${k==='xp'?'xp':'item'}" title="${hbNum(n)} ${Q_COINS[k]?.[1]||(CONS_BY_ID[k]||MAT_BY_ID[k])?.name||''}">${k==='xp'?'<em>EXP</em>':_fIco(Q_COINS[k]?.[0]||k,24)}<b>${hbNum(n)}</b></span>`).join('')
function qPay(give){for(const k in give){if(k==='xp')gainXp(give[k]);else if(Q_COINS[k])S[k]+=give[k];else if(CONS_BY_ID[k])addCons(k,give[k]);else addMat(k,give[k])}}
// Collects one quest, or everything that is ready
function claim(key){
 const list=questsReady().filter(q=>!key||q.key===key);if(!list.length)return
 const spots=list.map(q=>M.querySelector(`[data-quest="${q.key}"] .q-gift`)).filter(Boolean).map(e=>mkAt(e))
 const lv=S.lv
 for(const q of list){S.claims[q.key]=1;qPay(q.give)}
 save();chime('coin');chime('loot');quests();if(S.lv>lv){chime('win');toast('Level up! You are now level '+S.lv)}for(const q of list)M.querySelector(`[data-quest="${q.key}"]`)?.classList.add('just')
 qRain(spots,list)
}
// the rewards hop up to the purse
function qRain(spots,list){
 if(!fgMotion())return
 const to=M.querySelector('.fg-purse');if(!to)return;const [tx,ty]=mkAt(to)
 spots.slice(0,6).forEach(([x,y],s)=>Object.keys(list[s].give).forEach((k,j)=>{for(let i=0;i<3;i++){const f=document.createElement('div');f.className='mk-fly';f.innerHTML=_fIco(Q_COINS[k]?.[0]||k,26);G.append(f)
  const a=-Math.PI*(.2+.6*rand()),d=34+rand()*40,ms=620+rand()*220+s*60
  f.animate([{transform:`translate(${x}px,${y}px) translate(-50%,-50%) scale(.5)`,opacity:0},{transform:`translate(${x+cos(a)*d+j*14}px,${y+sin(a)*d}px) translate(-50%,-50%) scale(1.15)`,opacity:1,offset:.3},{transform:`translate(${tx+(rand()-.5)*120}px,${ty}px) translate(-50%,-50%) scale(.5)`,opacity:.2}],{duration:ms,easing:'cubic-bezier(.4,.1,.5,1)'}).onfinish=()=>f.remove()}}))
 setTimeout(()=>document.querySelectorAll('.mk-fly').forEach(e=>e.remove()),1800)
}
const qClock=ms=>{const m=Math.ceil(ms/6e4),h=Math.floor(m/60);return h>47?`${Math.floor(h/24)} days`:h?`${h} h ${m%60} min`:m+' min'}
const Q_TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.500 9.500 18 20 6.500"/></svg>'
function qRow(q,i){
 const ready=qFit(q),pct=Math.round(q.n/q.goal*100)
 return `<article class="q-row ${q.done?'done':ready?'ready':''}" data-quest="${q.key}" style="--i:${i}"><span class="q-pic">${_fIco(q.icon,50)}</span><div class="q-text"><h4>${q.line?`${q.name}<small>${seq(q.of).map(k=>`<i class="${k<q.step?'lit':''}"></i>`).join('')}</small>`:q.name}</h4>${q.line?`<p>${q.line}</p>`:''}<div class="q-line"><s><i style="width:${pct}%"></i></s><b>${hbNum(q.n)} / ${hbNum(q.goal)}</b></div></div>
  <div class="q-end"><div class="q-gift">${qGift(q.give)}</div>${q.done?`<span class="q-done">${Q_TICK}${q.line?'All done':'Collected'}</span>`:ready?hbBtn('Collect',`claim('${q.key}')`,'jade sm'):hbBtn('Go there',q.go,'plain sm')}</div></article>`
}
function qAllDone(b,list,label){
 const ready=qFit(b)
 return `<div class="q-bonus ${b.done?'done':ready?'ready':''}" data-quest="${b.key}"><span class="q-chest">${_fIco('ui_chest',62)}</span><div><p>${b.done?'Bonus collected':ready?'All done. Take your bonus':label}</p><div class="q-steps">${list.map(q=>`<i class="${q.done?'lit':''}"></i>`).join('')}</div></div><div class="q-gift">${qGift(b.give)}</div>${ready?hbBtn('Collect',`claim('${b.key}')`,'jade sm'):b.done?`<span class="q-done">${Q_TICK}</span>`:''}</div>`
}
function quests(){
 missions();page='quests';keys={}
 const now=Date.now(),day=qToday(),week=qWeek(),roads=qRoads(),n=questsReady().length,left=864e5-now%864e5,wleft=((Q_WEEK()+1)*7-3)*864e5-now
 const head=(t,ms,l)=>`<div class="q-head"><h3>${t}</h3><small>${l} <b>${qClock(ms)}</b></small></div>`
 hubShell('quests','Quests',n?`${n} reward${n===1?'':'s'} to collect`:'Nothing to collect right now',`<section class="fg-panel q-col">${head('Today',left,'New in')}<div class="q-list">${day.map(qRow).join('')}</div>${qAllDone(qBonus(day,'day'),day,'Finish all four for a bonus')}</section>
  <section class="fg-panel q-col">${head('This week',wleft,'New in')}<div class="q-list">${week.map(qRow).join('')}</div>${qAllDone(qBonus(week,'week'),week,'Finish all four for a big bonus')}</section>
  <section class="fg-panel q-col q-roads"><div class="q-head"><h3>Long roads</h3><small>No hurry</small></div><div class="q-list">${roads.map(qRow).join('')}</div>${hbBtn(n?`Collect all ${n}`:'Nothing to collect yet','claim()',n?'jade':'plain',!n)}</section>`)
}
