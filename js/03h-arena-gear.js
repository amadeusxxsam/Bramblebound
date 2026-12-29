// Bramblebound 0.9 - Gear that only the arena market sells: 18 weapons, 16 smaller pieces, 6 armour sets, 2 wings and 2 cloaks.
// source 'arena' keeps a piece out of the Market, chests, drops, blueprints and tier evolution. What the special effects do is
// written where shots, healing and damage are worked out (05-core-and-combat.js, 06-skills-combat.js); look for the "act" names.
{
 const put=(file,cols,rows,ids)=>{const s=ICON_SHEETS.push([`images/icons/${file}?v=atlas171`,cols,rows])-1;ids.forEach((id,i)=>registerAtlasIcon(id,s,i%cols,Math.floor(i/cols)))}

 /* ---------- Weapons: one Epic, one Legendary and one Astral for every class ---------- */
 const W=[
  ['wpn_x2_laurel','Laurel Recurve',0,'longbow',2,{cc:5},'far_sp','Hits on far foes give 6 stamina, +5% Crit'],
  ['wpn_x3_crowd','Crowdcaller Repeater',0,'crossbow',3,{cc:6,agi:7},'third_crit','Every third shot is a sure critical, +6% Crit, +7 Agility'],
  ['wpn_x4_orbit','Orbit Crescent',0,'boomerang',4,{agi:10,cc:8},'orbit_back','Flies back on a miss and then hits 25% harder, +10 Agility, +8% Crit'],
  ['wpn_x2_prism','Duelist’s Prism Wand',1,'wand',2,{cc:6,sta:12},'free_first','The first skill in every battle gives its stamina back, +6% Crit, +12 Stamina'],
  ['wpn_x3_storm','Stormglass Orb',1,'novaorb',3,{pctAtk:10,cc:6},'crit_jump','Critical hits jump on to a second foe, +10% Attack, +6% Crit'],
  ['wpn_x4_arbiter','Arbiter’s Star Staff',1,'froststaff',4,{sta:30,pctAtk:12},'scales','After a normal shot the next skill hits 15% harder, +30 Stamina, +12% Attack'],
  ['wpn_x2_pit','Pitbreaker Hammer',2,'warhammer',2,{def:9,hp:40},'shield_break','+20% damage to shielded foes, +9 Defense, +40 Health'],
  ['wpn_x3_twin','Champion’s Twin-Axe',2,'battleaxe',3,{def:13,pctHp:8},'shield_pct','Hits give a shield worth 6% of your health, +13 Defense, +8% Health'],
  ['wpn_x4_colossus','Colossus Maul',2,'maul',4,{def:20,hp:120},'quake_all','Every hit shakes all other foes for 20% of the damage, +20 Defense, +120 Health'],
  ['wpn_x2_victor','Victor’s Laurel Staff',3,'bloomstaff',2,{pctHeal:16,hp:30},'heal_shield','Healing also gives 20% of it as a shield, +16% Healing, +30 Health'],
  ['wpn_x3_mercy','Mercy Bell',3,'chimebell',3,{pctHeal:20,hp:60},'mercy','Below 30% health you heal 40% more, +20% Healing, +60 Health'],
  ['wpn_x4_phoenix','Phoenix Seed Rod',3,'seedrod',4,{pctHeal:30,sta:26},'last_stand','Once a battle a deadly hit leaves you with 1 health, +30% Healing, +26 Stamina'],
  ['wpn_x2_roar','Crowdroar Cannon',4,'cannon',2,{pctAtk:7,def:6},'push_back','Hits push foes back, +7% Attack, +6 Defense'],
  ['wpn_x3_ringmort','Ringmaster’s Mortar',4,'mortar',3,{pctAtk:11,cd:20},'wide_splash','30% bigger blast and deeper craters, +11% Attack, +20% Crit damage'],
  ['wpn_x4_finale','Grand Finale Launcher',4,'clockwork',4,{cc:10,cd:26},'fourth_triple','Every fourth normal shot fires three, +10% Crit, +26% Crit damage'],
  ['wpn_x2_grave','Gravepit Scythe',5,'vinescythe',2,{pctAtk:7,cc:3},'wither_hit','Hits wither the foe: less defense and healing, +7% Attack, +3% Crit'],
  ['wpn_x3_fallen','Fallen Champion’s Lantern',5,'lantern',3,{pctMinion:26,sta:18},'minion_kill','After every kill your minions hit 15% harder, up to 5 times a wave, +26% Minion power, +18 Stamina'],
  ['wpn_x4_oath','Oathbreaker Hex Staff',5,'hexstaff',4,{pctAtk:14,sta:24},'rage_steal','Hits take 8 rage from the foe and give you half of it, +14% Attack, +24 Stamina']
 ]
 put('sheet_arena_weapons.png',6,3,W.map(w=>w[0]))
 for(const [id,name,cls,sub,t,p,act,trait] of W)registerItem({id,name,slot:0,subType:sub,tier:t,classes:[cls],passive:p,active:act,traitText:trait,source:'arena',spriteKey:'wpn_'+sub})
 Object.assign(WEAPON_GRIPS,{
  x2_laurel:{at:[.36,.42],r:.80,arm:-.24,flip:1},x3_crowd:{at:[.38,.66],s:168,how:'aim',r:.76},x4_orbit:{at:[.17,.80],s:158,r:.12},
  x2_prism:{at:[.24,.75],s:176},x3_storm:{s:134,how:'hover'},x4_arbiter:{at:[.29,.71],s:188},
  x2_pit:{at:[.24,.75],s:180},x3_twin:{at:[.23,.76],s:186},x4_colossus:{at:[.24,.75],s:186},
  x2_victor:{at:[.29,.71],s:186},x3_mercy:{at:[.20,.80],s:158},x4_phoenix:{at:[.27,.73],s:184},
  x2_roar:{at:[.30,.66],s:166,how:'aim',r:.74},x4_finale:{at:[.16,.80],s:158,how:'aim',r:.66},
  x2_grave:{at:[.27,.70],s:190},x3_fallen:{at:[.5,.07],s:142,how:'hang',arm:-.30},x4_oath:{at:[.31,.69],s:188}
 })

 /* ---------- Masks, off-hands and jewelry ---------- */
 const A=[
  ['msk_a3_gladiator','Gladiator Half-Mask',3,'mask',3,null,{pctHp:7,cd:20},'','+7% Health, +20% Crit damage'],
  ['msk_a4_wins','Mask of a Thousand Wins',3,'mask',4,null,{pctAtk:11,cc:9},'','+11% Attack, +9% Crit'],
  ['shd_a2_pitwall','Pitwall Shield',1,'shield',2,CLS_HEAVY,{def:10,hp:40},'thorns','Throws 15% of the damage back, +10 Defense, +40 Health'],
  ['shd_a3_sunring','Sunring Shield',1,'shield',3,CLS_HEAVY,{def:15,dr:9},'battle_shield_lg','Every battle begins with 48 shield, 9% less damage taken, +15 Defense'],
  ['quv_a2_showman','Showman’s Quiver',1,'quiver',2,CLS_LIGHT,{agi:5,cc:5},'long_range','+12% damage on long shots, +5 Agility, +5% Crit'],
  ['quv_a3_laurel','Laurel Quiver',1,'quiver',3,CLS_LIGHT,{cc:7,cd:22},'sp_on_crit','Critical hits give 12 stamina, +7% Crit, +22% Crit damage'],
  ['tot_a2_ringside','Ringside Totem',1,'totem',2,CLS_MAGES,{pctAtk:7,pctSp:8},'turn_sp','+5 stamina every turn, +7% Attack, +8% Stamina'],
  ['tot_a3_judge','Judge’s Idol',1,'totem',3,CLS_MAGES,{pctAtk:10,pctHp:8},'turn_shield','12 shield every turn, +10% Attack, +8% Health'],
  ['sum_a3_beast','Beastmaster’s Horn',1,'summoner',3,null,null,'','Calls a Ring Stag that gores foes and shields you'],
  ['sum_a4_cage','Champion’s Star Cage',1,'summoner',4,null,null,'','Calls a Star Champion that pierces foes and heals you'],
  ['nck_a3_ring','Medal of the First Ring',8,'necklace',3,null,{pctHp:9,atk:14},'','+9% Health, +14 Attack'],
  ['nck_a4_comet','Comet Laurel',8,'necklace',4,null,{pctAtk:11,pctSp:14},'','+11% Attack, +14% Stamina'],
  ['rng_a3_victory','Knuckle of Victory',9,'ring',3,null,{atk:16,cd:18},'','+16 Attack, +18% Crit damage'],
  ['rng_a4_eternal','Eternal Ring',9,'ring',4,null,{pctHp:8,pctAtk:7,cc:6},'','+8% Health, +7% Attack, +6% Crit'],
  ['brc_a3_chain','Chainbreaker Cuff',11,'bracelet',3,null,{agi:7,atk:15},'','+7 Agility, +15 Attack'],
  ['brc_a4_undefeated','Bracer of the Undefeated',11,'bracelet',4,null,{def:15,pctHp:8,agi:7},'','+15 Defense, +8% Health, +7 Agility']
 ]
 put('sheet_arena_acc.png',4,4,A.map(a=>a[0]))
 const PET={
  sum_a3_beast:{name:'Ring Stag',hpMult:1.0,atkMult:.94,col:'#ff9c4a',accent:'#ffe2a0',style:'stag',skills:[{name:'Crowd Gore',type:'pierce_shot',mult:1.12},{name:'Red Cape',type:'shield_rage',shield:30,rage:14}]},
  sum_a4_cage:{name:'Star Champion',hpMult:1.32,atkMult:1.16,col:'#ffd766',accent:'#a8d4ff',style:'astral',skills:[{name:'Final Star',type:'crit_pierce',mult:1.32},{name:'Encore',type:'heal_sp_cd',healPct:.12,sp:16}]}
 }
 for(const [id,name,slot,sub,t,cls,p,act,trait] of A){
  const pet=PET[id],key=pet&&'relic_'+id;if(pet)SUMMONER_RELICS[key]=pet
  registerItem({id,name,slot,subType:sub,tier:t,classes:cls,passive:pet?{hp:10+t*14,sta:4+t*4}:p,active:pet?'summon_companion':act||null,summonId:pet?key:null,traitText:trait,source:'arena',spriteKey:pet?'off_'+key:'arena_'+sub})
 }

 /* ---------- Armour sets ---------- */
 const sets=[
  {id:'set_x2_sandrunner',name:'Sandrunner',tier:2,armorType:'light',classes:CLS_LIGHT,helmName:'Hood',bodyName:'Vest',bonus2:{agi:5,cc:4},bonus4:{atk:13,agi:8,cc:6,sta:14},desc2:'+5 AGI · +4% Crit',desc4:'+13 ATK · +8 AGI · +6% Crit · +14 SP'},
  {id:'set_x4_skylaurel',name:'Skylaurel',tier:4,armorType:'light',classes:CLS_LIGHT,helmName:'Winged Helm',bodyName:'Cuirass',bonus2:{agi:9,pctAtk:7},bonus4:{pctAtk:15,agi:16,cc:10,hp:90},desc2:'+9 AGI · +7% ATK',desc4:'+15% ATK · +16 AGI · +10% Crit · +90 HP'},
  {id:'set_x2_pitguard',name:'Pitguard',tier:2,armorType:'heavy',classes:CLS_HEAVY,helmName:'Crested Helm',bodyName:'Breastplate',bonus2:{def:8,atk:8},bonus4:{def:14,atk:15,hp:70},desc2:'+8 DEF · +8 ATK',desc4:'+14 DEF · +15 ATK · +70 HP'},
  {id:'set_x4_colossus',name:'Colossus',tier:4,armorType:'heavy',classes:CLS_HEAVY,helmName:'Stone Helm',bodyName:'Stoneplate',bonus2:{def:18,pctHp:8},bonus4:{def:30,pctHp:14,atk:26,dr:12},desc2:'+18 DEF · +8% HP',desc4:'+30 DEF · +14% HP · +26 ATK · −12% Dmg Taken'},
  {id:'set_x2_ringoracle',name:'Ring Oracle',tier:2,armorType:'robe',classes:CLS_MAGES,helmName:'Circlet',bodyName:'Vestment',bonus2:{sta:14,atk:6},bonus4:{atk:15,sta:22,hp:50,cc:4},desc2:'+14 SP · +6 ATK',desc4:'+15 ATK · +22 SP · +50 HP · +4% Crit'},
  {id:'set_x4_starjudge',name:'Starjudge',tier:4,armorType:'robe',classes:CLS_MAGES,helmName:'Halo Helm',bodyName:'Robe',bonus2:{pctAtk:10,hp:70},bonus4:{pctAtk:20,hp:130,pctSp:20,cc:7},desc2:'+10% ATK · +70 HP',desc4:'+20% ATK · +130 HP · +20% SP · +7% Crit'}
 ]
 const backs=[
  ['wng_x2_banner','Banner Wings','wings',CLS_MAGES,2,{sta:20,pctAtk:6},'Rebirth (Mages), +20 Stamina, +6% Attack'],
  ['wng_x4_victory','Victory Seraph Wings','wings',CLS_MAGES,4,{pctAtk:13,pctHp:9,sta:34},'Rebirth (Mages), +13% Attack, +9% Health, +34 Stamina'],
  ['clk_x2_gladiator','Gladiator’s Cape','cloak',CLS_WARRIORS,2,{atk:12,hp:45,def:6},'Rebirth (Warriors), +12 Attack, +45 Health, +6 Defense'],
  ['clk_x4_undefeated','Cape of the Undefeated','cloak',CLS_WARRIORS,4,{pctAtk:9,def:18,pctHp:8},'Rebirth (Warriors), +9% Attack, +18 Defense, +8% Health']
 ]
 put('sheet_arena_armor.png',7,4,[...sets.flatMap(s=>[2,4,5,6].map(n=>s.id+'_s'+n)),...backs.map(b=>b[0])])
 // How each piece sits on the hero; see 01-sprites-and-inventory.js for what the numbers mean
 Object.assign(HELM_FIT,{
  set_x2_sandrunner_helm:{size:.93,s:.54,u:.66,v:.52,x:4,y:-46,cropAntennae:true,face:[.63,-1,-12],lining:[.66,.51,.285,.31],tuck:[-84,72,17]},
  set_x2_pitguard_helm:{heavy:true,size:.96,dx:-7,s:.50,u:.80,v:.70,x:26,y:-40,cropAntennae:true,face:[.61,8,-10],inner:[-30,-62,46,-62,44,-14,-24,-8]},
  set_x2_ringoracle_helm:{size:.93,s:.54,u:.66,v:.50,x:4,y:-46,cropAntennae:true,face:[.66,-1,-11],lining:[.66,.50,.26,.27],tuck:[-84,72,17]},
  set_x4_skylaurel_helm:{size:.94,dx:-5,s:.55,u:.72,v:.55,x:14,y:-44,cropAntennae:true,face:[.54,8,-15],inner:[-20,-74,42,-74,41,-18,-10,-14],jaw:20},
  set_x4_colossus_helm:{heavy:true,size:.96,dx:-6,s:.46,u:.72,v:.58,x:20,y:-52,cropAntennae:true,face:[.50,6,-26],dark:true,inner:[-26,-60,46,-60,43,8,30,15,-2,13,-22,6]},
  set_x4_starjudge_helm:{size:.94,dx:-4,s:.62,u:.64,v:.68,x:6,y:-44,cropAntennae:true,face:[.50,-2,-16],lining:[.61,.69,.24,.21],tuck:[-84,72,17]}
 })
 Object.assign(BODY_FIT,{
  set_x2_sandrunner_body:{s:.46,y:-49,cx:132,ry:44,near:[3,7],far:[12.4,3.7],neck:[86,18,99,36,117,67,130,55,151,36,182,15],pad:[-34,-7,86,-7,86,47,69,98,45,116,41,100,4,96,-34,73]},
  set_x2_pitguard_body:{s:.475,y:-54,cx:136,ry:33,near:[0,3.9],far:[14,0],neck:[91,18,107,31,136,38,164,31,181,18],pad:[-43,-7,75,-7,75,73,58,96,48,104,3,82,-43,62]},
  set_x2_ringoracle_body:{s:.50,y:-49,cx:122,ry:36,near:[1,8],far:[15.4,3.6],neck:[86,18,102,36,120,60,139,36,166,15],pad:[-59,-7,58,-7,58,73,36,153,12,120,2,95,-59,87]},
  set_x4_skylaurel_body:{s:.465,y:-49,cx:152,ry:38,near:[2,7],far:[13,3.4],neck:[108,15,122,33,152,62,179,33,196,15],pad:[-23,-7,95,-7,88,73,68,109,54,146,14,157,-23,131]},
  set_x4_colossus_body:{s:.47,y:-54,cx:170,ry:38,near:[1,2],far:[17,0],neck:[122,18,140,40,170,58,199,40,218,18],pad:[-22,-7,107,-7,111,73,79,112,52,119,-2,106,-22,95]},
  set_x4_starjudge_body:{s:.52,y:-49,cx:104,ry:27,near:[0,8],far:[15.6,4],neck:[65,18,79,29,104,47,128,29,142,18],pad:[-56,-7,52,-7,52,87,43,93,24,79,7,50,-56,44]}
 })
 Object.assign(BOOTS_FIT,{
  set_x2_sandrunner_boots:{s:.205,x:72,cut:70},set_x2_pitguard_boots:{s:.216,x:66,cut:70},set_x2_ringoracle_boots:{s:.204,x:70,cut:60},
  set_x4_skylaurel_boots:{s:.204,x:88,rim:[14,14,40,27,80,33,110,27,128,16]},set_x4_colossus_boots:{s:.216,x:58,cut:70},set_x4_starjudge_boots:{s:.204,x:62,cut:60}
 })
 Object.assign(GLOVES_FIT,{
  set_x2_sandrunner_gloves:{s:.275,at:[66,30],cut:52},set_x2_pitguard_gloves:{s:.29,at:[60,36],cut:60},set_x2_ringoracle_gloves:{s:.275,at:[68,30],cut:52},
  set_x4_skylaurel_gloves:{s:.275,at:[70,26],rim:[6,14,30,28,56,40,72,62,88,40,112,28,134,14]},set_x4_colossus_gloves:{s:.29,at:[64,34],cut:60},set_x4_starjudge_gloves:{s:.265,at:[62,20],rim:[2,18,14,25,36,30,62,32,90,30,110,25,122,17]}
 })
 Object.assign(MASK_FIT,{
  msk_a3_gladiator:{at:[143,190],x:-18,y:-52,s:.405,eyes:[[143,190,50,26],[300,190,28,26]]},
  msk_a4_wins:{at:[126,200],x:-18,y:-52,s:.41,eyes:[[126,200,46,24],[280,194,28,24]]}
 })
 for(const s of sets)registerArmorSet({...s,gloveName:'Gloves',shoeName:'Boots',source:'arena',sharedTrim:false})
 for(const [id,name,sub,cls,t,p,trait] of backs)registerItem({id,name,slot:7,subType:sub,tier:t,reqReb:1,classes:cls,passive:p,traitText:trait,source:'arena',spriteKey:'back_'+sub})
}
