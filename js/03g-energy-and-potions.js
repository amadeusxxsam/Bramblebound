// Bramblebound 0.9 - Energy for the map, the second shelf of potions, and the Rage Shot.
// Loaded after the Market and before the battle core. Everything here is called by name from the older files.

/* ---------- Pictures ---------- */
{
 const put=(file,cols,rows,ids)=>{const s=ICON_SHEETS.push([`images/icons/${file}?v=atlas170`,cols,rows])-1;ids.forEach((id,i)=>id&&registerAtlasIcon(id,s,i%cols,Math.floor(i/cols)))}
 put('sheet_arena_icons.png',4,4,['ui_energy','ui_energy_off','ui_monster_book','ui_mirror_shard','ui_mode_waves','ui_mode_time','ui_mode_duel','ui_mode_replica','ui_mode_gauntlet','ui_mode_training','ui_prize_pot','ui_parts_pouch','ui_seal_bronze','ui_seal_silver','ui_seal_gold','ui_arena_shop'])
 put('sheet_potions2.png',4,5,['cons_heal_m','cons_heal_l','cons_heal_x','cons_sp_l','cons_rage_l','cons_stone','cons_purify','cons_giant','cons_calm','cons_eagle','cons_thorn','cons_vamp','cons_phoenix','cons_chrono','cons_swift','cons_energy','cons_clover'])
}

/* ---------- Energy ---------- */
// A stage on the map costs one energy. It holds five, and one comes back every five minutes.
// S.energy = {n: how many, at: when the running five minutes began}. Every question about the time goes through energyClock,
// so a server can answer it later and nothing else has to change.
const EN_MAX=5,EN_EVERY=5*6e4,EN_LEVELUP=3
const energyClock=()=>Date.now()
function energyNow(){
 const now=energyClock();let e=S.energy
 if(!e||!Number.isFinite(e.n)||!Number.isFinite(e.at))e=S.energy={n:EN_MAX,at:now}
 if(e.at>now)e.at=now // the clock was turned back: the wait starts again, nothing is lost
 const back=Math.floor((now-e.at)/EN_EVERY)
 if(back>0){e.n=Math.min(EN_MAX,e.n+back);e.at+=back*EN_EVERY}
 if(e.n>=EN_MAX)e.at=now
 return e
}
const energyWait=()=>{const e=energyNow();return e.n>=EN_MAX?0:Math.max(0,e.at+EN_EVERY-energyClock())}
const energyTime=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function energyAdd(n){const e=energyNow(),was=e.n;e.n=Math.min(EN_MAX,e.n+n);energyDraw();return e.n-was}
const energyFill=()=>{const e=energyNow(),wait=energyWait();return `${seq(EN_MAX).map(i=>`<i class="en-nut ${i<e.n?'on':''}">${atlasIcon(i<e.n?'ui_energy':'ui_energy_off',26)}</i>`).join('')}<b>${wait?energyTime(wait):'Full'}</b>`}
const energyBar=()=>{const e=energyNow();return `<span class="en-bar" role="status" aria-label="Energy ${e.n} of ${EN_MAX}" title="Energy: every stage on the map costs one. One comes back every 5 minutes, and a new level gives ${EN_LEVELUP}.">${energyFill()}</span>`}
// Only what changed is touched: the clock every second, the acorns when one is spent or comes back
function energyDraw(){
 const e=energyNow(),wait=energyWait()
 document.querySelectorAll('.en-bar').forEach(el=>{
  if(el.querySelectorAll('.en-nut.on').length!==e.n){el.innerHTML=energyFill();el.setAttribute('aria-label',`Energy ${e.n} of ${EN_MAX}`)}
  else el.querySelector('b').textContent=wait?energyTime(wait):'Full'
 })
}
setInterval(()=>{if(document.querySelector('.en-bar'))energyDraw()},1000)

// The door to every stage on the map: is it open, and is there energy for it? Arena battles cost nothing.
const mapAllOpen=()=>!!S.testMap // the test switch in Settings
const stageOpen=s=>mapAllOpen()||s<=S.clears
function stageEnter(m,s){
 if(m!==0&&m!==7)return true
 if(!stageOpen(s)){toast('Clear Stage '+s+' first');return false}
 const e=energyNow()
 if(e.n<1){energyEmpty();return false}
 if(e.n>=EN_MAX)e.at=energyClock()
 e.n--;save();energyDraw()
 return true
}
function energyEmpty(){
 const wait=energyTime(energyWait()),have=getCons('cons_energy')
 sound(240,.25,120)
 document.querySelectorAll('.en-bar').forEach(el=>{el.classList.remove('empty');void el.offsetWidth;el.classList.add('empty')})
 if(!have)return toast(`Out of energy. The next acorn is ready in ${wait}`)
 gameConfirm('Out of energy',`<div class=ig-facts><span>${atlasIcon('ui_energy',36)}Next acorn<b>${wait}</b></span><span>${atlasIcon('cons_energy',36)}Acorn Cordials<b>${have}</b></span></div>Drink one for 1 energy?`,()=>{useSupply('cons_energy')},'Drink it',false)
}

/* ---------- The potions ---------- */
// say = the words on the shelf. effect = what it does (see DRINKS). once = one per battle. outside = used from the Bag, not in battle.
// gems + daily = sold for gems, only so many a day.
{
 const P=(id,name,short,col,price,effect,desc,extra,rank,gold,inputs,qty=2)=>registerRecipe({kind:'brew',id:'brew_'+id.slice(5),qty,rank,gold,inputs,out:{id,name,short,glyph:'🧪',col,price,effect,desc,...extra}})
 P('cons_heal_m','Hearty Healing Tonic','Heal+','#58e07a',95,'heal','Restores 35% of your health.',{pct:.35},1,30,{spring_dew:3,wild_clover:2,amber_sap:1})
 P('cons_heal_l','Greater Healing Tonic','Heal++','#2fb45c',150,'heal','Restores 45% of your health.',{pct:.45},2,50,{distilled_dew:2,wild_clover:3})
 P('cons_heal_x','Royal Nectar','Royal','#ffc840',340,'heal','Restores 70% of your health. One per battle.',{pct:.70,once:true},4,120,{royal_honeycore:1,distilled_dew:2,glow_pollen:1},1)
 P('cons_sp_l','Greater Stamina Dew','SP Dew+','#4ab8ff',130,'sp','Restores 70 stamina.',{amt:70},2,45,{distilled_dew:2,crystal_dewdrop:1})
 P('cons_rage_l','Greater Rage Draught','Rage+','#ff6a2a',170,'rage','Gives 60 rage.',{amt:60},3,70,{ember_powder:2,amber_sap:2})
 P('cons_stone','Stoneheart Flask','Stone','#c8a070',190,'shield','A shield worth 20% of your health.',{pct:.20},3,75,{ironcurl_plate:2,amber_sap:2,distilled_dew:1})
 P('cons_purify','Purifying Elixir','Purify','#e6fbff',150,'purify','Washes off every bad effect and keeps new ones away for 2 turns.',{},2,55,{distilled_dew:2,bitter_root:2})
 P('cons_giant','Giant’s Sap','Giant','#e0a030',160,'giant','Your attacks this turn hit 35% harder.',{},3,65,{amber_sap:3,ember_powder:1})
 P('cons_calm','Stillwind Vial','Calm','#cfe6f0',110,'calm','No wind this turn and on your next one.',{},1,40,{moth_dust:2,spring_dew:2})
 P('cons_eagle','Eagle-Eye Oil','Eagle','#ffd83a',120,'eagle','Shows the whole path of your shots this turn.',{},1,40,{glow_pollen:1,lantern_glass:1})
 P('cons_thorn','Thornskin Oil','Thorns','#6cb84a',140,'thorn','Throws 25% of the damage you take back at the attacker, for 2 turns.',{},2,55,{briar_carapace:2,bitter_root:2})
 P('cons_vamp','Vampire Nectar','Vampire','#e0304a',170,'vamp','Your attacks this turn heal you for 30% of their damage.',{},3,70,{venom_extract:1,weaver_fang:1})
 P('cons_phoenix','Phoenix Dewdrop','Phoenix','#ff9a3a',460,'phoenix','If you fall, you rise again with 25% health. One per battle.',{once:true},5,180,{volatile_amber:1,ember_powder:2,royal_honeycore:1},1)
 P('cons_chrono','Chrono Drop','Chrono','#a07cff',180,'chrono','Every skill is ready 2 turns sooner.',{},4,80,{runic_dust:1,distilled_dew:2})
 P('cons_swift','Swiftwing Brew','Swift','#8fd8ff',130,'swift','Your next turn comes sooner.',{},2,50,{velvet_moth_wing:1,spring_dew:3})
 P('cons_energy','Acorn Cordial','Energy','#ffbf3a',0,'energy','Gives 1 energy for the map.',{outside:true,gems:10,daily:3},4,150,{royal_honeycore:1,glow_pollen:2,acorn_shell:3},1)
 P('cons_clover','Clover Draught','Clover','#7be05a',220,'clover','Your next battle on the map drops rare materials more often.',{outside:true},3,80,{wild_clover:6,distilled_dew:1},1)
 CONS_BY_ID.cons_repair_kit.outside=true
 // The Market asks 50% more for the simple drinks, up to twice as much for the strongest, and sells only so many of each a day.
 // Brewing them costs what it always did. base = the price before that.
 for(const c of CONSUMABLE_CATALOG){
  const b=c.base=c.price;if(c.gems)continue
  c.price=Math.round(b*(b<=70?1.5:b<=110?1.65:b<=200?1.8:2)/5)*5;c.daily=b<=70?8:b<=110?5:b<=200?3:1
 }
}
const CONS_ORDER=['heal','sp','rage','shield','antidote','purify','crit','giant','vamp','thorn','calm','eagle','swift','chrono','phoenix','energy','clover','repair']
const consShelf=()=>CONSUMABLE_CATALOG.slice().sort((a,b)=>CONS_ORDER.indexOf(a.effect)-CONS_ORDER.indexOf(b.effect)||a.idx-b.idx)

/* ---------- Drinking in battle ---------- */
// Every bad effect a hero can carry
function cleanseUnit(u){u.poison=0;u.scorch=false;u.wither=0;u.frailty=0;u.snared=0;u.slimed=0;u.moonDust=0;u.cold=0;u.frozen=0}
const anyCd=u=>Object.values(u.cd).some(n=>n>0)
// no: why it would be wasted now (or nothing). go: what it does.
const DRINKS={
 heal:{no:u=>u.hp>=u.max&&'Health is already full',go(u,c){heal(u,c.pct?Math.round(u.max*c.pct):Math.max(38,Math.round(u.max*.25)))}},
 sp:{no:u=>u.sp>=u.sta&&'Stamina is already full',go(u,c){const n=c.amt||35;u.sp=Math.min(u.sta,(u.sp||0)+n);label(u,`+${n} SP`,'#6ce4ff')}},
 rage:{no:u=>u.rage>=100&&'Rage is already full',go(u,c){const n=c.amt||35;u.rage=Math.min(100,(u.rage||0)+n);label(u,`+${n} Rage`,'#ff9d3b')}},
 shield:{go(u,c){const n=c.pct?Math.max(40,Math.round(u.max*c.pct)):32;u.shield=(u.shield||0)+n;label(u,`+${n} Shield`,'#ffd666')}},
 antidote:{go(u){u.poison=0;u.scorch=false;u.wither=0;u.frailty=0;heal(u,15);label(u,'✦ Cleansed','#9eff7a')}},
 purify:{go(u){cleanseUnit(u);u.immune=2;label(u,'✦ Pure for 2 turns','#e6fbff')}},
 crit:{go(u){u.tempCrit=(u.tempCrit||0)+.25;label(u,'🎯 +25% Crit','#ffe45e')}},
 giant:{go(u){u.sapBoost=.35;label(u,'Giant strength!','#ffc04a')}},
 vamp:{go(u){u.vamp=.30;label(u,'Thirsty!','#ff5a70')}},
 thorn:{go(u){u.thornSkin=2;label(u,'Thornskin for 2 turns','#8fe06a')}},
 calm:{no:u=>u.calm>0&&'The air is already still',go(u){u.calm=2;B.wind=0;label(u,'The wind lies down','#dff4ff')}},
 eagle:{go(u){B.eagle=true;label(u,'Eagle eye!','#ffe45e')}},
 swift:{go(u){u.at-=30;B.orderCache=null;label(u,'Swift!','#a8e4ff')}},
 chrono:{no:u=>!anyCd(u)&&'Every skill is ready already',go(u){for(const k in u.cd)if(u.cd[k]>0)u.cd[k]=Math.max(0,u.cd[k]-2);label(u,'◷ Skills 2 turns sooner','#c4a8ff')}},
 phoenix:{no:u=>u.revive===1&&'You will already rise again',go(u){u.revive=1;u.revivePct=.25;label(u,'Phoenix blessing','#ffb060')}}
}
const drinkBlock=(u,c)=>!DRINKS[c.effect]?c.name+' is used from the Bag':c.once&&u.drunk?.[c.id]?'One '+c.name+' per battle':DRINKS[c.effect].no?.(u)||''
function drinkUp(u,c){
 (u.drunk??={})[c.id]=1
 sound(620,.22,1080)
 DRINKS[c.effect].go(u,c)
 if(S.fx&&typeof spawnSparks==='function')spawnSparks(u.x,u.y-60,c.col,16,210)
}
// The effects that last: called when a unit's turn begins
function drinksTurn(u){
 for(const v of B.units){v.sapBoost=0;v.vamp=0}
 for(const k of ['immune','thornSkin','calm'])if(u[k]>0)u[k]--
 B.eagle=false
}

/* ---------- Used from the Bag ---------- */
function useSupply(id){
 const c=CONS_BY_ID[id];if(!c)return
 if(c.effect==='repair')return useFieldRepairKit()
 if(getCons(id)<1)return toast('Out of '+c.name)
 if(c.effect==='energy'){if(!energyAdd(1))return toast('Your energy is already full');toast('+1 energy')}
 else if(c.effect==='clover'){if(S.clover)return toast('You already carry luck into your next battle');S.clover=1;toast('Your next battle on the map will be a lucky one')}
 else return
 addCons(id,-1);save();chime('loot');energyDraw()
 if(page==='inventory')drawBag()
}

/* ---------- Buying ---------- */
const consBought=c=>{const d=Q_DAY(),s=S.consDay;return s&&s.d===d?s[c.id]||0:0}
const consLeft=c=>c.daily?Math.max(0,c.daily-consBought(c)):99
const consPoor=(c,n=1)=>consLeft(c)<n||(c.gems?S.d<c.gems*n:S.g<c.price*n)
const consPrice=(c,n=1)=>c.gems?`<span class="fg-gold">${_fIco('ui_gems',22)}${hbNum(c.gems*n)}</span>`:fgGold(c.price*n)
const consNote=c=>c.daily?`<p class="hb-kind">${consLeft(c)?`${consLeft(c)} left today`:'Sold out until tomorrow'}</p>`:''
function consBuy(c,n=1){
 if(consLeft(c)<n){toast('Sold out until tomorrow');return false}
 if(!(c.gems?pay(0,0,c.gems*n):pay(c.price*n)))return false
 if(c.daily){const d=Q_DAY();if(S.consDay?.d!==d)S.consDay={d};S.consDay[c.id]=(S.consDay[c.id]||0)+n}
 addCons(c.id,n);save();return true
}

/* ---------- Rage Shot ---------- */
// Whoever has no ultimate ready to use still gets something for a full rage bar: the next normal shot hits 60% harder and empties it.
const RAGE_SHOT=1.6
const rageShotReady=u=>!!u&&!u.npc&&u.rage>=100&&!kitOf(u).load.some(i=>skillById(i)?.kind==='ultimate')
