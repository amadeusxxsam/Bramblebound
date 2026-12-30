// Bramblebound 0.9 - The Monster Book: every creature you meet, what it does, what it drops, and prizes for hunting it.
// The pages build themselves. A new biome only has to add its stage table to BOOK_BIOMES below; its monsters then appear on a page of
// their own. MON_NOTES (skills and advice) and RARE_FINDS (the trophy) can follow later: without them a page shows what the game knows anyway.
// S.book = {seen:{type:1}, kills:{type:n}, parts:{type:n}, miss:{type:n since the last rare find}, paid:{key:1}}

const BOOK_BIOMES=()=>[BIOME1_STAGES,BIOME2_STAGES,BIOME3_STAGES,BIOME4_STAGES,BIOME5_STAGES]
// creatures that never stand in a stage table because others call them
const BOOK_CALLED={3:[58,59],4:[72]}

// The straw dummy of the training ground is a creature like any other, only it never gets a turn and has no page
const DUMMY=species.push(['Straw Dummy',18,62,468,391,'Stands still',6,4])-1
ENEMY_3STATE[DUMMY]={idle:imageOf('images/enemies/straw-dummy-idle.png?v=atlas172'),hit:imageOf('images/enemies/straw-dummy-hit.png?v=atlas172'),attack:imageOf('images/enemies/straw-dummy-idle.png?v=atlas172'),scale:400,glowCol:'#ffd98a',footY:.935}

/* ---------- Rare finds: one trophy for every monster ---------- */
// [monster, name, description], in the order of images/icons/sheet_rare_finds.png (10 a row)
const RARE_FINDS=[
 [0,'Crowned Thorn','A huge thorn that grew through a golden ring.'],[15,'Golden Acorn','Solid gold, and far too heavy to throw.'],[6,'Emerald Wing Scale','Still hums when you hold it to the light.'],[14,'Perfect Curl Shell','A shell rolled without a single gap.'],[1,'Everburning Wick','Its green flame has never gone out.'],
 [17,'Dew Pearl','A ripple is caught inside it for ever.'],[16,'Ancient Sap Fossil','Something very small is still waiting in there.'],[18,'Moonlit Antenna','It bends towards the moon.'],[19,'Hexed Spindle','It winds thread when nobody looks.'],[20,'Queen’s Lullaby Bell','Its wax rings softly, and mites fall asleep.'],
 [21,'Lucky Burr','It sticks to good luck, too.'],[4,'Mossback’s Crown Horn','From the crown of the forest’s oldest guardian.'],[23,'Spiral Mire Opal','A shell that turned to opal in the mud.'],[24,'Laughing Puffcap','Its spots have been grinning for years.'],[25,'Prism Eye Lens','It shows you everything a thousand times.'],
 [26,'Iron Mandible','It still snaps shut if you are careless.'],[27,'Swamp Star Lantern','A tiny star lives in this seed.'],[28,'Crimson Siphon Ring','A ring of teeth. Do not put it on.'],[29,'Bubbling Toadstone','It never stops simmering.'],[30,'Captured Wisp','It would like to go home.'],
 [31,'Fungal Scythe Claw','The glowing threads are still growing.'],[32,'Matron’s Heartcap','A mushroom shaped like a mother’s heart.'],[33,'Giggle Spore','It tickles.'],[22,'Sovereign’s Sceptre Cap','The broken top of a royal staff.'],[35,'Sun Scarab Plate','A small sun is stamped into the shell.'],
 [36,'Crystal Comb','Honeycomb turned to clear crystal.'],[37,'Sunlance Tip','Still warm from the last dive.'],[38,'Hourglass Jaw','Sand runs between its jaws, always.'],[39,'Solar Thread','Spun from the first light of the day.'],[40,'Secret Recipe','Sticky, sealed, and hard to read.'],
 [41,'Molten Knuckle','A fist of resin that never cooled down.'],[42,'Golden Chime Wing','It plays one perfect note.'],[43,'Dawn-Edge Blade','It shines brightest at sunrise.'],[44,'Royal Wax Seal','The crowned bee opens every door.'],[45,'Honey Dewdrop Tooth','Sweet, and very small.'],
 [34,'Matriarch’s Amber Crown','Lightning still crawls through the amber.'],[47,'Living Rune','The rune changes when you blink.'],[48,'Obelisk Tip','It points at something far away.'],[49,'Hollow Wingbone','Blow into it and the wind answers.'],[50,'Tomb Key','Nobody knows which tomb.'],
 [51,'Weeping Totem Eye','It has cried the same tear for a century.'],[52,'Prayer Beads','They count themselves.'],[53,'Gravity Pebble','Smaller stones circle it.'],[54,'Last Candle','It lights the way for those who are gone.'],[55,'Widow’s Brooch','Beautiful, if you like spiders.'],
 [56,'Whispering Skull','It knows a few secrets and most of the gossip.'],[57,'Milk Skull Tooth','Its first one.'],[58,'Unhatched Pearl Egg','Best kept cold.'],[59,'Silver Spinneret','It spins the finest thread there is.'],[46,'Warden’s Hexcoil','The coil tightens when you are not careful.']
]
// in the order of images/icons/sheet_rare_finds2.webp (4 a row)
const RARE_FINDS2=[
 [61,'Evergreen Quill','It writes, and it smells of the forest.'],[62,'Brass Snow Goggles','One lens is cracked. The other has seen everything.'],[63,'Silent Feather','Drop it and you hear nothing at all.'],[64,'Heart of the Snowball','What was rolling all along.'],
 [65,'Glass Scythe','So thin that you see through the edge.'],[66,'Ice-Shod Claw','It never slips.'],[67,'Cracked Bell Clapper','The last note is still in it.'],[68,'Ember in Ice','Neither one gives way.'],
 [69,'Bottled Aurora','The night sky, corked.'],[70,'Miner’s Lantern','It burned under the snow for years.'],[71,'Frozen Antler','Shed in the coldest winter anyone remembers.'],[72,'Frostbell Hat','Somebody will want it back.'],
 [60,'Rimebore’s Fang','Broken on a rock. That is how you know where to stand.']
]
const RARE_BY_TYPE=Object.fromEntries([...RARE_FINDS,...RARE_FINDS2].map(f=>[f[0],f])),rareId=t=>'find_'+t
{
 for(const [list,url,cols,rows] of [[RARE_FINDS,'images/icons/sheet_rare_finds.png?v=atlas172',10,5],[RARE_FINDS2,'images/icons/sheet_rare_finds2.webp?v=atlas194',4,4]]){
 const s=ICON_SHEETS.push([url,cols,rows])-1
 list.forEach(([t,name,desc],i)=>{registerMaterial({id:rareId(t),name,cat:'rare',rar:monBoss(t)?4:3,glyph:'❖',col:'#ffd766',source:species[t][0],desc});registerAtlasIcon(rareId(t),s,i%cols,Math.floor(i/cols))})
 }
}
function monBoss(t){return BOOK_BIOMES().some(b=>b[b.length-1][0]===t)}

/* ---------- Notes ---------- */
// type: [what it is, advice, [[skill, what it does], ...]]
const MON_NOTES={
 0:['Heavy vanguard','Wait out Thorn Guard, then hit it hard.',[['Thorn Lob','A bramble shot.'],['Briar Slam','A heavy shot that digs a crater.'],['Thorn Guard','Two turns with a shield, 25% less damage and thorns.']]],
 14:['Armoured rammer','Shots into its curl are wasted. Save your best one.',[['Bark Lob','A lump of bark.'],['Rolling Dash','Rolls across the field into you.'],['Iron Curl','Two turns with a shield and 45% less damage.']]],
 15:['Heavy artillery','It is slow and soft. Get it first.',[['Acorn Volley','A big acorn.'],['Split-Nut','An acorn that breaks into three on the way down.']]],
 16:['Siege','Do not stay in the sap: it slows you down.',[['Amber Lob','A splash of amber.'],['Sticky Sap','Leaves a sticky pool for three turns.']]],
 6:['Flying hunter','It moves every turn. Aim last.',[['Venom Dart','Light poison for 2 turns.'],['Briar Sting','Swoops in and stings.']]],
 17:['Water support','Break the bubble with a small shot first.',[['Skipping Orb','Bounces once and splashes.'],['Dew Bubble','A bubble for the weakest ally that swallows most of one hit.'],['Agile Leap','Jumps to a new spot.']]],
 18:['Flying disruptor','Its dust makes your aim sway for a turn.',[['Moth Spark','A small moonlit shot.'],['Moonscale Dust','Dazzles you.']]],
 1:['Poison hexer','Bring an antidote.',[['Spore Lob','A cloud of spores.'],['Spore Puff','Strong poison for 3 turns.'],['Shroom Hex','Poison, and you take 28% more damage for 2 turns.']]],
 19:['Snare hexer','Move before it snares you.',[['Vine Lash','A whipping vine.'],['Briar Snare','Roots you for a turn and drains 18 stamina.']]],
 20:['Summoner','Its mites never stop coming. Go for the mother.',[['Bark Volley','A piece of the hive.'],['Brood Hatch','Calls Burr Mites.'],['Hive Shield','Shields an ally.']]],
 21:['Swarmer','One small hit is enough.',[['Clinging Burr','Throws itself at you.']]],
 4:['Boss of Bramblewood','Below half health it grows stronger and calls more often.',[['Thorncast','Thorns that root you, later poison you.'],['Seismic Quake','The ground breaks open.'],['Bark Guard','A thick shield.'],['Call of the Bramble','Calls a forest creature.']]],
 23:['Heavy vanguard','Slime slows your steps.',[['Slime Spit','Slows you down.'],['Shell Retreat','Hides in its shell behind a shield.']]],
 24:['Poison artillery','Leave the cloud at once.',[['Spore Puff','A poisonous puff.'],['Spore Sac','Bursts into a cloud that stays.']]],
 25:['Flying skirmisher','Wind does not bend its shots.',[['Tail Needle','A fast, straight needle.'],['Twin Strafe','Two needles in a row.']]],
 26:['Armoured bruiser','Keep your distance.',[['Mud Shot','A heavy lump of mud.'],['Mire Lunge','Leaps at you and drags you closer.']]],
 27:['Light hexer','Do not heal while you are withered.',[['Lantern Spark','A glowing shot.'],['Wither Hex','Less defense and half healing for 2 turns.'],['Bog Flare','Dazzles you.']]],
 28:['Life drainer','It heals from every needle that hits.',[['Needle Spray','Three needles that heal it.'],['Siphon Lash','Lashes you from close by.']]],
 29:['Siege','The boiling mire burns whoever stands in it.',[['Bog Gulp','A glob of acid.'],['Mire Boil','Leaves a boiling pool.'],['Bog Call','Calls a Glimmerdarter once.']]],
 30:['Flying disruptor','Marsh Blind comes back every fourth turn.',[['Wisp Orb','A drifting light.'],['Marsh Blind','Blinds you.']]],
 31:['Elite assassin','Half of its leaps are critical. Keep a shield up.',[['Scythe Wave','A flat, straight cut.'],['Scythe Leap','Jumps at you and slashes.']]],
 32:['Summoner','Clear the Sporelings when they stand together.',[['Pod Volley','Three pods.'],['Brood Pods','Calls Sporelings.'],['Spore Ward','Shields every ally nearby.']]],
 33:['Swarmer','It bites when it gets close.',[['Spore Spit','A small shot.'],['Puff Bite','Hops over and bites.']]],
 22:['Boss of the Sporefen','Below half health it blooms: poison rain follows.',[['Spore Barrage','Three poisonous bombs.'],['Root-Quake','Shakes the whole field.'],['Sporeling Call','Calls Sporelings.'],['Overbloom','Once: a shield and a rain of poison.']]],
 35:['Heavy vanguard','Break the amber crystals it basks in.',[['Amber Crush','Rams the ground into a crater.'],['Amber Shell','Two turns with a shield and thorns.'],['Amber Basking','Draws strength from a crystal.']]],
 36:['Artillery','It needs a honey pot nearby for its worst attack.',[['Honey Shell','A heavy shell.'],['Comb Barrage','Breaks into three and burns.'],['Honey Fountain','Turns a honey pot into a fountain.']]],
 37:['Flying skirmisher','Its stings burn for 2 turns.',[['Solar Sting','A burning shot.'],['Sunlance Dive','Dives at you.']]],
 38:['Armoured bruiser','Two of them love to close in from both sides.',[['Pouncing Hop','Jumps at you.'],['Mandible Crush','A crushing shot that digs a crater.'],['Sandpit Snare','Roots you and drains stamina.']]],
 39:['Sun hexer','Wash off the hex before a big hit lands.',[['Pollen Orb','A golden orb.'],['Sun Hex','Burns you, and you take 28% more damage.']]],
 40:['Healer','Always first. It undoes your work.',[['Honey Flask','Leaves a sticky pool.'],['Nectar Brew','Heals, cleanses and shields the weakest ally.']]],
 41:['Siege','Watch the barrels between you.',[['Molten Resin','A burning, sticky pool.'],['Resin Smash','Burns you.'],['Resin Charge','Charges at you.'],['Barrel Breaker','Knocks over a honey barrel.']]],
 42:['Flying disruptor','Its chime costs you stamina and time.',[['Gilded Pulse','A humming shot.'],['Sonic Chime','Dazzles you, drains 20 stamina, delays your turn.'],['Honey Run','Drinks from a honey pot to heal.']]],
 43:['Elite assassin','It feints before it rushes.',[['Solar Rend','Cuts of light.'],['Blade Rush','Rushes through you.'],['Vaulting Feint','Leaps over you.']]],
 44:['Summoner','You cannot walk past it.',[['Advance','Marches on you behind its shield.'],['Call Honey Mites','Calls a Honey Mite.']]],
 45:['Swarmer','It pops and burns.',[['Honey Pop','Burns for 2 turns.']]],
 34:['Boss of the Ambersteppe','Do not strike the Aegis: it has thorns.',[['Golden Lightning','Bolts from her staff.'],['Amber Slam','Shakes the field.'],['Royal Aegis','Heals, with a shield and thorns.'],['Royal Swarm','Calls a creature of the cliffs.']]],
 47:['Heavy vanguard','Braziers feed its stones.',[['Runestone Bash','Digs a crater.'],['Rune Guard','Two turns with a shield and 45% less damage.'],['Ember Stones','Throws burning stones from a brazier.']]],
 48:['Artillery totem','It hides behind obelisks. Break them.',[['Arcane Orb','A glowing orb.'],['Rune Barrage','Breaks into three and withers you.'],['Obelisk Phase','Moves to an obelisk.']]],
 49:['Flying skeleton','Quick, but its bones are thin.',[['Bone Shard','A splinter of bone.'],['Bone Lance Dive','Dives at you.']]],
 50:['Armoured skeleton','Withered, you lose a quarter of your defense.',[['Crypt Cleave','A heavy cut.'],['Tomb Gore','Withers you.'],['Tomb Pounce','Jumps on you.']]],
 51:['Hexer totem','It lights the braziers around it.',[['Threefold Hex','Three bolts of mint fire.'],['Gravity Hex','You take 30% more damage and lose 18 stamina.'],['Kindle Brazier','Lights a brazier.']]],
 52:['Healer spirit','Silence it before the others.',[['Spirit Mist','Weakens you and drains stamina.'],['Spirit Mend','Heals, cleanses and shields an ally.'],['Vase Step','Hides in a vase and moves.'],['Brazier Blessing','A brazier heals the group.']]],
 53:['Siege golem','Columns near it become weapons.',[['Monolith Slam','Leaves a rune rift that withers.'],['Pillar Hurl','Throws a whole column.'],['Ground Breaker','Cracks the ground.']]],
 54:['Flying disruptor','Keep some stamina in reserve.',[['Spirit Spark','A cold spark.'],['Phantom Wail','A wail that throws you off.']]],
 55:['Egg layer','Break the egg before it hatches.',[['Crypt Web','Webs you to the spot.'],['Lay Egg Sac','Lays an egg that hatches runners.']]],
 56:['Summoner','The skulls stop when it falls.',[['Soul Bolt','A bolt of soul fire.'],['Raise Skullmites','Calls Skullmites.'],['Ossuary Ward','Shields its group.']]],
 57:['Swarmer','A small shot is plenty.',[['Skull Snap','Snaps at you.']]],
 58:['Egg','It does nothing, until it hatches.',[['Hatching','Runners crawl out.']]],
 59:['Runner','Very fast, very weak.',[['Fang Rush','Runs at you and bites.']]],
 46:['Boss of the Wildmint Ruins','Obelisks and orbs lend it power. Break them early.',[['Rune Beam','Orbs that weaken you and drain stamina.'],['Crystal Coil','Whips the whole field with its tail.'],['Obelisk Communion','Draws lances from the stones.'],['Raise Ossuary','Calls the dead.']]],
 61:['Heavy vanguard','While it is curled up, its quills hurt you back.',[['Pine Quills','Three quick needles.'],['Quill Storm','Six needles that spread out.'],['Pinecone Curl','Two turns with a shield and thorns.'],['Cone Rain','Rams a pine until its cones come down on you.']]],
 62:['Artillery on runners','Keep away from the front of the sled.',[['Frozen Barrel','Bursts wide and costs you stamina.'],['Sled Ram','Races into you and pushes you back.'],['Hot Barrels','Fills two barrels at the warm spring. These burn.']]],
 63:['Flying hunter','You hear it once, then it is there.',[['Frost Feathers','Two icy feathers.'],['Silent Swoop','Dives at you and chills you.'],['Wing Blizzard','Snow in your eyes: your aim sways.'],['Lights Out','Blows out a lantern, then dives. Near a dark lantern creatures stay hidden: stand beside it to light it again.']]],
 64:['Armoured bruiser','A crater or a hill between you will not stop the ball. Distance will.',[['Packed Snow','A hard snowball.'],['Great Snowball','A huge ball that hits a wide area.'],['Snowball Push','Rolls its ball right over you.'],['Snowman Roll','A snowman in its way makes the ball twice as big.']]],
 65:['Elite assassin','It hits hardest of all, but glass breaks. Strike first.',[['Glass Shards','Three straight shards that crack your armour.'],['Glass Leap','Jumps at you and cracks your armour.'],['Into the Ice','Hides in ice crystals and leaps out next turn. Hit the crystals: it takes 40% more and loses the leap.']]],
 66:['Wall of ice','Do not waste your best shot on the frozen ball.',[['Frost Breath','A straight cloud that wind does not bend.'],['Ice Ball Roll','Rolls over you.'],['Deep Freeze','Two turns with a shield and 45% less damage, and it heals.'],['Boulder Den','Curls up beside a boulder and heals a lot.']]],
 67:['Support','Silence the bell before you go for the others.',[['Cold Toll','A ring of sound that drains 18 stamina and delays your turn.'],['Bell of Frost','Shields everyone around it.'],['Frostbell Choir','Every frostbell on the field answers with a shock wave.']]],
 68:['Siege','Steam burns for two turns. Bring a cleanse.',[['Scalding Vent','Burns you and leaves a small cloud.'],['Blinding Steam','A wide cloud that stays two turns.'],['Geyser','Plugs a spring until it bursts.'],['Steam cloud','Inside it your angle and power wander. Walk out of it.']]],
 69:['Flying disruptor','Its light splits in three. Do not stand where they meet.',[['Prism Split','Three coloured rays of ice.'],['Aurora Flare','Dazzles you.'],['Crystal Fan','Its beam breaks in an ice crystal and comes out threefold.']]],
 70:['Ambusher','Watch the ridge in the snow, not the lantern.',[['Ice Lump','A lump of ice.'],['Under the Snow','Digs under you and comes up on the other side.'],['Undermine','Tunnels under a cairn and brings the stones down on you.']]],
 71:['Charger','It lowers its head before it runs.',[['Boulder Hurl','A block of ice from its antlers.'],['Antler Charge','Runs you down and throws you far back.'],['Boulder Toss','Tears a boulder out of the snow and throws it.']]],
 72:['Woken scenery','It comes closer when you do not see it. One good shot at it while it is still a snowman ends that.',[['Snowball','Costs you stamina.'],['Snow Slam','Hops up to you and drops on you.'],['Pack Snow','Below half health it patches itself up, once.']]],
 60:['Boss of the Frostbell Highlands','When it goes under, run for rock.',[['Rime Orb','Ice from its throat, later three at once.'],['Burrow Hunt','Comes up beside you. Rock softens it.'],['Snow Wakes','Snowmen turn their heads.'],['The Maw Below','On a boulder or cairn its teeth break.'],['The Lights Die','Below 58% health. Then it breathes rime.']]]
}
const bookNote=t=>MON_NOTES[t]||['Creature',`Known for: ${species[t]?.[5]||'nothing yet'}.`,[[species[t]?.[5]||'Attack','Nothing more is written yet.']]]

/* ---------- What is counted ---------- */
const bookState=()=>{const s=S.book??={};for(const k of ['seen','kills','parts','miss','paid'])s[k]??={};return s}
function bookSee(t){if(t==null||t===DUMMY||B?.isDebugDummy||B?.training)return;const s=bookState();if(!s.seen[t]){s.seen[t]=1;s.fresh=1}}
// One defeated creature. rolls = what it dropped (nothing in the arena). Gives back the id of a rare find, or nothing.
const RARE_LUCK={foe:[.08,15],boss:[.25,4]}
function bookKill(t,rolls,luck=0){
 if(t==null||t===DUMMY)return null
 const s=bookState();s.seen[t]=1;s.kills[t]=(s.kills[t]||0)+1
 if(!rolls)return null
 s.parts[t]=(s.parts[t]||0)+rolls.reduce((n,r)=>n+r.qty,0)
 if(!RARE_BY_TYPE[t])return null
 const [chance,sure]=RARE_LUCK[monBoss(t)?'boss':'foe'],miss=(s.miss[t]||0)+1
 if(miss>=sure||rand()<chance*(1+luck*.15)){s.miss[t]=0;s.paid[t+':found']=1;return rareId(t)}
 s.miss[t]=miss;return null
}

/* ---------- Prizes ---------- */
// Three seals for the parts a monster left you, one prize for its first rare find, one for a biome with every rare find.
const SEALS=[['bronze','Bronze seal'],['silver','Silver seal'],['gold','Gold seal']]
const sealNeed=t=>monBoss(t)?[8,20,40]:[12,35,80]
const bookPage=t=>Math.max(0,bookPages().findIndex(p=>p.list.includes(t)))
const sealGive=(t,k)=>{const b=1+bookPage(t)*.5+(monBoss(t)?1:0);return [{g:Math.round(200*b),xp:Math.round(80*b)},{d:Math.round(2.5*b),whetstone:Math.round(3*b),xp:Math.round(160*b)},{d:Math.round(5*b),a:Math.round(8*b),[bookPage(t)>1?'sunstone':'whetstone']:Math.round((bookPage(t)>1?1:4)*b)}][k]}
const findGive=t=>monBoss(t)?{d:11,a:20}:{d:4,a:7}
// The prize for a whole biome is worth what that biome is worth: its own finds and stones for that stretch of the road. Astral Cores begin with the ruins.
const PAGE_GIVE=[{d:9,a:20,whetstone:6,mossback_heartstone:1},{d:15,a:35,whetstone:12,biolume_gland:4},{d:25,a:60,sunstone:4,royal_honeycore:3},{d:36,a:100,sunstone:5,astral_core:1},{d:48,a:130,sunstone:6,astral_core:2}]
const pageGive=i=>PAGE_GIVE[i]||{d:36+(i-3)*12,a:100+(i-3)*30,astral_core:i-2}
const bookPages=()=>BOOK_BIOMES().map((rows,i)=>({i,name:WORLD_BIOMES[i].name,col:WORLD_BIOMES[i].accent,list:[...new Set(rows.flat()),...(BOOK_CALLED[i]||[])].sort((a,b)=>monBoss(a)-monBoss(b))}))
function bookDue(t){
 const s=bookState(),l=[];sealNeed(t).forEach((n,k)=>{if((s.parts[t]||0)>=n&&!s.paid[t+':'+k])l.push([t+':'+k,sealGive(t,k)])})
 if(RARE_BY_TYPE[t]&&s.paid[t+':found']&&!s.paid[t+':find'])l.push([t+':find',findGive(t)])
 return l
}
const pageDone=p=>p.list.some(t=>RARE_BY_TYPE[t])&&p.list.every(t=>!RARE_BY_TYPE[t]||bookState().paid[t+':found'])
const pageDue=p=>pageDone(p)&&!bookState().paid['page:'+p.i]
const bookReady=()=>bookPages().reduce((n,p)=>n+p.list.reduce((m,t)=>m+bookDue(t).length,0)+(pageDue(p)?1:0),0)
function bookClaim(t){
 const due=t==='page'?(p=>pageDue(p)?[['page:'+p.i,pageGive(p.i)]]:[])(bookPages()[bookTab]):bookDue(t);if(!due.length)return
 for(const [key,give] of due){bookState().paid[key]=1;qPay(give)}
 save();chime('win');toast(due.length>1?due.length+' prizes collected':'Prize collected');bookDraw()
}
// spare rare finds can be traded: the first one always stays
const rareTrade=t=>monBoss(t)?40:15
function bookTrade(t){const id=rareId(t);if(getMat(id)<2)return;spendMats({[id]:1});S.a+=rareTrade(t);save();chime('coin');toast('+'+rareTrade(t)+' arena tokens');bookDraw()}

/* ---------- The book itself ---------- */
let bookTab=0,bookSel=null
function bookOpen(tab=bookTab,sel=null){
 page='book';keys={};bookTab=tab;const p=bookPages()[tab],s=bookState();s.fresh=0
 bookSel=sel??p.list.find(t=>bookDue(t).length)??p.list.find(t=>s.seen[t])??p.list[0]
 chime('page');bookDraw()
}
function bookDraw(){
 const pages=bookPages(),p=pages[bookTab],s=bookState(),t=bookSel,seen=!!s.seen[t],k=s.kills[t]||0,parts=s.parts[t]||0,note=bookNote(t),find=RARE_BY_TYPE[t],found=!!s.paid[t+':found'],spare=getMat(rareId(t))
 const met=p.list.filter(x=>s.seen[x]).length,finds=p.list.filter(x=>s.paid[x+':found']).length,base=MONSTER_STATS[t]||{hp:2,atk:1.7,def:6,agi:0}
 const tile=x=>{const on=s.seen[x],due=bookDue(x).length,n=sealNeed(x).filter(v=>(s.parts[x]||0)>=v).length;return `<button class="plain mb-mon ${x===t?'on':''} ${on?'':'dark'} ${monBoss(x)?'boss':''}" onclick="bookSel=${x};chime('page');bookDraw()" title="${on?species[x][0]:'Not met yet'}"><canvas data-mon="${x}" width="168" height="150"></canvas>${n?`<i class="mb-seal">${_fIco('ui_seal_'+SEALS[n-1][0],26)}</i>`:''}${s.paid[x+':found']?`<i class="mb-got">${_fIco(rareId(x),26)}</i>`:''}${due?'<sup>!</sup>':''}</button>`}
 const bar=(l,v,max)=>`<p><span>${l}</span><s><i style="width:${clamp(v/max*100,6,100)}%"></i></s></p>`
 const need=sealNeed(t),drops=MONSTER_DROP_TABLES[t],dropList=drops?[drops.shared,drops.common,...drops.rares].filter(Boolean):[]
 const due=bookDue(t)
 const right=!seen?`<div class="mb-none"><canvas data-mon="${t}" data-dark="1" width="420" height="340"></canvas><h2>Unknown</h2><p>Meet this creature in ${p.name} to fill its page.</p></div>`:`<header class="mb-top"><canvas data-mon="${t}" width="560" height="500"></canvas><div><h2>${species[t][0]}</h2><small>${note[0]}</small><p class="mb-count"><b>${hbNum(k)}</b> defeated</p>
   <div class="mb-bars">${k?bar('Health',base.hp,3.7)+bar('Attack',base.atk,2.5)+bar('Defense',base.def+2,18)+bar('Speed',base.agi+3,11):'<em>Defeat it once to learn its strengths</em>'}</div></div></header>
  <section><h3>Skills</h3>${k>=3?`<ul class="mb-skills">${note[2].map(([n,d])=>`<li><b>${n}</b> ${d}</li>`).join('')}</ul><p class="mb-tip">${note[1]}</p>`:`<em>Defeat it ${3-k} more time${3-k>1?'s':''} to learn its skills</em>`}</section>
  <section><h3>Parts <span>${hbNum(parts)}</span></h3><div class="mb-drops">${k>=6?dropList.map(d=>`<span title="${MAT_BY_ID[d.id]?.name}">${_fIco(d.id,44)}<b>${d.chance?Math.round(Math.min(1,d.chance)*100)+'%':'Always'}</b></span>`).join(''):`<em>Defeat it ${6-k} more time${6-k>1?'s':''} to learn what it drops</em>`}</div>
   <div class="mb-seals">${SEALS.map(([id,n],i)=>`<span class="${parts>=need[i]?'got':''}" title="${n}: ${need[i]} parts">${_fIco('ui_seal_'+id,44)}<s><i style="width:${clamp((parts-(need[i-1]||0))/(need[i]-(need[i-1]||0))*100,0,100)}%"></i></s><b>${need[i]}</b></span>`).join('')}</div></section>
  ${find?`<section class="mb-find ${found?'got':''}">${_fIco(rareId(t),64)}<div><h3>${found?find[1]:'Rare find'}</h3><p>${found?find[2]:'Something precious, still hidden. Keep hunting it on the map.'}</p></div>${spare>1?`<button class="fg-btn plain sm" onclick="bookTrade(${t})" title="You keep one">Trade 1 of ${spare} ${_fIco('ui_arena_token',20)}${rareTrade(t)}</button>`:''}</section>`:''}
  ${due.length?`<button class="fg-btn jade big mb-claim" onclick="bookClaim(${t})">Collect ${qGift(due.reduce((a,[,g])=>{for(const k in g)a[k]=(a[k]||0)+g[k];return a},{}))}</button>`:''}`
 show8(`<section class="forge mbook"><header class="mb-head"><h1>Monster Book</h1><button class="fg-x" onclick="home()" aria-label="Close">×</button></header>
  <nav class="mb-tabs">${pages.map(q=>`<button class="plain ${q.i===bookTab?'on':''}" style="--ac:${q.col};--n:${q.i}" onclick="bookOpen(${q.i})"><i></i><span>${q.name}</span>${q.list.some(x=>bookDue(x).length)||pageDue(q)?'<sup>!</sup>':''}</button>`).join('')}</nav>
  <article class="mb-left"><h2>${p.name}</h2><p class="mb-sum"><span>${met} of ${p.list.length} met</span><span>${finds} of ${p.list.length} rare finds</span></p><div class="mb-grid">${p.list.map(tile).join('')}</div>
   ${pageDue(p)?`<button class="fg-btn jade mb-claim" onclick="bookClaim('page')">Biome complete! ${qGift(pageGive(p.i))}</button>`:bookState().paid['page:'+p.i]?'<p class="mb-full">Every rare find collected</p>':`<p class="mb-full"><span>Every rare find of this biome</span>${qGift(pageGive(p.i))}</p>`}</article>
  <article class="mb-right" data-boss="${monBoss(t)?1:0}">${right}</article></section>`)
 const r=M.querySelector('.mb-right');if(r&&r.scrollHeight>r.clientHeight+2)r.classList.add('full') // much to tell: closer lines, smaller picture
 bookArt()
}
// Where in its picture the creature really is, so that it fills its frame and nothing of it is cut off. A page opened straight from the disk may not look
// into pictures: then the whole picture is shown.
const bookBox={}
function bookFit(t,im,fw,fh){
 if(bookBox[t])return bookBox[t]
 let box=[0,0,fw,fh]
 try{
  const k=Math.min(1,160/Math.max(fw,fh)),w=Math.ceil(fw*k),h=Math.ceil(fh*k),c=document.createElement('canvas');c.width=w;c.height=h
  const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0,fw,fh,0,0,w,h);const d=q.getImageData(0,0,w,h).data
  let l=w,r=-1,o=h,u=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>14){l=Math.min(l,x);r=Math.max(r,x);o=Math.min(o,y);u=Math.max(u,y)}
  if(r>=l&&u>=o){l=Math.max(0,l-1);o=Math.max(0,o-1);box=[l/k,o/k,Math.min(fw,(r+2)/k)-l/k,Math.min(fh,(u+2)/k)-o/k]}
 }catch(e){}
 return bookBox[t]=box
}
// Paints the creatures; pictures that are still loading get their turn a moment later
function bookArt(){
 let wait=false
 for(const cv of M.querySelectorAll('canvas[data-mon]')){
  if(cv._done)continue
  const t=+cv.dataset.mon,e=ENEMY_3STATE[t],im=e?.idle;if(!im?.complete||!im.naturalWidth){if(im)wait=true;continue}
  const fw=im.naturalWidth/(e.idleCols||e.idleFrames||1),fh=im.naturalHeight/(e.idleRows||1),[sx,sy,sw,sh]=bookFit(t,im,fw,fh),z=Math.min(cv.width*.94/sw,cv.height*.92/sh),w=sw*z,h=sh*z,q=cv.getContext('2d')
  q.imageSmoothingQuality='high';q.drawImage(im,sx,sy,sw,sh,(cv.width-w)/2,(cv.height-h)/2,w,h)
  if(!bookState().seen[t]){q.globalCompositeOperation='source-in';q.fillStyle='#5a4326';q.fillRect(0,0,cv.width,cv.height)}
  cv._done=1
 }
 if(wait&&page==='book')setTimeout(bookArt,160)
}
