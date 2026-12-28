# Bramblebound: art list for the Arena update

23 files are needed, plus 2 optional ones. Tick them off as you go; they can arrive in any order.

## Rules for every file

- **Style:** the same painted fantasy look as the current icons: soft light from the upper left, thin dark outline, rich colours, natural forest materials (wood, chitin, amber, leaf, stone, brass).
- **Transparent background** on everything except the scenes. If your tool cannot do that, use one flat colour that appears nowhere in the art, and I will cut it out.
- **Sheets:** equal cells, one item centred in each, about 8% empty space on every side, nothing crossing into the next cell.
- **No text, numbers, frames, drop shadows or glow** around items. The game adds rarity glow itself.
- **Order:** left to right, then down, exactly as listed.
- **Format:** PNG or WebP. Larger than the stated size is fine if the proportions stay the same.

## A. Scenes (3 files, no transparency)

| # | File | Size | What it shows |
|---|---|---|---|
| 1 | `arena_hall` | 2000×1125 | Inside a colosseum grown from giant tree roots, at dusk. Lanterns, hanging banners with an ant crest, tiered seats fading into shadow. Keep the middle calm and rather dark, because six mode cards stand there. |
| 2 | `monster_book` | 2000×1125 | A huge old field journal lying open on a mossy desk, seen from above. Two blank parchment pages fill most of the picture. Pressed leaves, a quill, a magnifying glass and a candle only around the edges. |
| 3 | `training_ground` | 1280×720 | A sunny forest clearing behind a battle: wooden fences, straw targets and weapon racks far away. Sky in the upper half. Leave the bottom quarter simple, because the game draws the ground there. No characters. |

**Optional**

| # | File | Size | What it shows |
|---|---|---|---|
| 24 | `arena_battle` | 1280×720 | The colosseum seen from the sand, crowd of tiny bugs in the stands. Same layout rules as the training ground. |
| 25 | `arena_keeper` | 1024×1536, transparent | Shopkeeper: an old scarred beetle gladiator with a bronze shoulder plate and one broken horn, standing, facing the viewer, full body. |

## B. Interface sheets (5 files)

### 4. `icons_arena`: 4 columns × 4 rows, 1024×1024

1. **Energy, full:** a plump acorn glowing warm gold from inside
2. **Energy, empty:** the same acorn, same size and angle, dull grey-brown and dark
3. **Monster book:** closed leather journal with a beetle emblem and a brass clasp
4. **Mirror Shard:** jagged piece of silver mirror with a faint ant reflection
5. **Waves:** three claw marks over a rising wave of dust
6. **Time Attack:** brass stopwatch with a small arrow as its hand
7. **Duel:** two crossed swords in front of a small round shield
8. **Replica:** ant mask, left half natural, right half silver mirror
9. **Thornpath Gauntlet:** crown of thorns around a glowing path
10. **Training:** round straw target with an arrow in the centre
11. **Prize pot:** clay pot overflowing with coins and gems
12. **Parts pouch:** open hunter's pouch with a claw and a wing sticking out
13. **Bronze seal:** bronze wax-style medal with a beetle
14. **Silver seal:** the same medal in silver
15. **Gold seal:** the same medal in gold with small laurels
16. **Arena shop:** market stall with a red awning and a token on its sign

### 5. `icons_potions`: 4 columns × 5 rows, 1024×1280

Different bottle shapes, so they can be told apart when small. The last 3 cells stay empty.

1. **Hearty Healing Tonic (35% HP):** medium round bottle, bright green
2. **Greater Healing Tonic (45% HP):** larger bottle, deep green, leaf-shaped stopper
3. **Royal Nectar (70% HP):** ornate golden flask with a small crown, honey-gold liquid
4. **Greater Stamina Dew:** tall blue bottle shaped like a water drop
5. **Greater Rage Draught:** squat red-orange bottle with horns, liquid like fire
6. **Stoneheart Flask:** bottle made of grey stone with an amber core
7. **Purifying Elixir:** clear bottle, white shining liquid, a sprig of herbs inside
8. **Giant's Sap:** heavy jug with a fist emblem, thick amber sap
9. **Stillwind Vial:** thin vial holding a motionless feather in pale mist
10. **Eagle-Eye Oil:** flat bottle with an eye emblem, yellow oil
11. **Thornskin Oil:** dark green bottle wrapped in thorns
12. **Vampire Nectar:** crimson vial with two small fangs as its stopper
13. **Phoenix Dewdrop:** glowing orange drop held by two golden feathers
14. **Chrono Drop:** hourglass-shaped bottle with violet liquid
15. **Swiftwing Brew:** slim sky-blue bottle with little wings
16. **Acorn Cordial (+1 energy):** acorn-shaped flask, glowing gold like the energy icon
17. **Clover Draught (better drops):** green bottle with a four-leaf clover floating inside

### 6. `mode_posters`: 3 columns × 2 rows, 1536×1280 (each 512×640, filled to the edges, not transparent)

Painted scenes. Keep the lower quarter dark and simple, because the title goes there.

1. **Waves:** an ant archer on a hill facing a swarm of beetles and wasps
2. **Time Attack:** the same kind of fight inside a giant glowing clock face
3. **Duel:** two armoured ants facing each other across the sand
4. **Replica:** an ant looking at its silver mirror double, broken glass in the air
5. **Thornpath Gauntlet:** a narrow path through giant thorns with eight lanterns, a dark shape at the end
6. **Training:** an ant practising on straw dummies in the sun

### 7. `gauntlet_cards`: 3 columns × 3 rows, 768×768

Symbols for the nine cards. The card frames already exist.

| Cell | Card | Effect | Symbol |
|---|---|---|---|
| 1 | Giant's Strength | +30% damage | clenched glowing fist |
| 2 | Second Breath | heal 25% | green heart with a leaf |
| 3 | Bark Skin | shield worth 20% of your health | bark-covered shield |
| 4 | Swift Feet | your turns come sooner | winged boot |
| 5 | Bouncing Shots | each shot bounces once | ball with a zigzag trail |
| 6 | Fat Purse, Fat Foes | foes +20% health, the pot gets an extra prize | grinning beetle hugging a purse |
| 7 | Storm Season | strong wind every turn | dark tornado |
| 8 | Fog of War | the aiming line is hidden | eye covered by mist |
| 9 | Thin Blood | healing is halved | cracked heart, dripping |

### 8. `training_dummy`: 2 columns × 1 row, 1024×512

A straw dummy shaped like a beetle, tied to a post, with a painted target on its belly and button eyes. It faces **left**. Its feet stand at the same height in both cells.

1. Standing still
2. Just hit: leaning back, straw flying

## C. Rare finds, one per monster (4 files)

One trophy icon for every monster, cells of 256×256. My plan: 8% chance per kill and certain by the 15th; bosses 25% and certain by the 4th.

### 9. `rare_bramblewood`: 4 columns × 3 rows, 1024×768

| Cell | Monster | Rare find | Picture |
|---|---|---|---|
| 1 | Thornback Bruiser | Crowned Thorn | huge curved thorn with a natural gold ring |
| 2 | Acorn Lobber | Golden Acorn | polished solid-gold acorn |
| 3 | Thornwing | Emerald Wing Scale | shining green wing piece |
| 4 | Barkhide Sowbug | Perfect Curl Shell | tightly rolled armour spiral |
| 5 | Sporewick | Everburning Wick | candle wick with a green flame, on a mushroom cap |
| 6 | Dewdrop Strider | Dew Pearl | pearl with a water ripple inside |
| 7 | Sap Mortar | Ancient Sap Fossil | amber block with a tiny bug in it |
| 8 | Dusk Moth | Moonlit Antenna | feathery silver-blue antenna |
| 9 | Bramble Weaver | Hexed Spindle | black wooden spindle with violet runes |
| 10 | Hollow Hive-Mother | Queen's Lullaby Bell | small bell made from hive wax |
| 11 | Burr Mite | Lucky Burr | tiny golden spiky burr |
| 12 | Mossback (boss) | Mossback's Crown Horn | large mossy horn with a green gem root |

### 10. `rare_sporefen`: 4 columns × 3 rows, 1024×768

| Cell | Monster | Rare find | Picture |
|---|---|---|---|
| 1 | Mireback Snail | Spiral Mire Opal | snail-shaped opal, teal and violet |
| 2 | Puffcap Lobber | Laughing Puffcap | mushroom cap whose spots form a grin |
| 3 | Glimmerdarter | Prism Eye Lens | many-faced rainbow eye lens |
| 4 | Bogsnapper | Iron Mandible | heavy dark pincer with rust-gold edges |
| 5 | Lanternfly Mystic | Swamp Star Lantern | tiny natural lantern with a star inside |
| 6 | Fenleech Siphon | Crimson Siphon Ring | ring-shaped row of teeth, red glow |
| 7 | Cauldron Toadbug | Bubbling Toadstone | round green stone with moving bubbles |
| 8 | Will-o-Midge | Captured Wisp | blue ghost flame in a seed pod |
| 9 | Mycelium Mantis | Fungal Scythe Claw | mantis claw overgrown with glowing threads |
| 10 | Broodshroom Matron | Matron's Heartcap | heart-shaped red mushroom |
| 11 | Sporeling Puff | Giggle Spore | round smiling fluffy spore |
| 12 | Sporewick Sovereign (boss) | Sovereign's Sceptre Cap | royal glowing mushroom on a broken staff tip |

### 11. `rare_ambersteppe`: 4 columns × 3 rows, 1024×768

| Cell | Monster | Rare find | Picture |
|---|---|---|---|
| 1 | Amberback Scarab | Sun Scarab Plate | golden back shell with a sun marking |
| 2 | Honeycomb Mortar | Crystal Comb | honeycomb turned to clear crystal |
| 3 | Sunlance Hornet | Sunlance Tip | long glowing golden stinger |
| 4 | Canyon Antlion | Hourglass Jaw | two jaws shaped like an hourglass, sand between |
| 5 | Pollen Weaver | Solar Thread | ball of shining golden thread |
| 6 | Nectar Apothecary | Secret Recipe | honey-stained rolled note with a wax seal |
| 7 | Resin Crusher | Molten Knuckle | resin fist fragment with orange cracks |
| 8 | Gilded Cicada | Golden Chime Wing | golden wing shaped like a harp |
| 9 | Sunblade Mantis | Dawn-Edge Blade | curved blade arm shining like sunrise |
| 10 | Waxguard Sentinel | Royal Wax Seal | big wax seal with a crowned bee |
| 11 | Honey Mite | Honey Dewdrop Tooth | tiny amber tooth |
| 12 | Honeybolt Matriarch (boss) | Matriarch's Amber Crown | small amber crown with lightning inside |

### 12. `rare_wildmint`: 4 columns × 4 rows, 1024×1024 (last 2 cells empty)

| Cell | Monster | Rare find | Picture |
|---|---|---|---|
| 1 | Runestone Golem | Living Rune | small stone tablet, glowing mint rune |
| 2 | Obelisk Mortar | Obelisk Tip | dark pyramid point with a cyan core |
| 3 | Bonewing Striker | Hollow Wingbone | carved bone flute shaped like a wing |
| 4 | Tombguard Beetle | Tomb Key | heavy old key with a beetle handle |
| 5 | Cursed Mint-Totem | Weeping Totem Eye | carved wooden eye, one mint-green tear |
| 6 | Reliquary Wisp-Monk | Prayer Beads | ghostly blue bead string |
| 7 | Monolith Crusher | Gravity Pebble | floating stone with smaller stones around it |
| 8 | Lantern Phantom | Last Candle | melted candle with a pale ghost flame |
| 9 | Cryptweaver Spider | Widow's Brooch | silver spider brooch with a violet gem |
| 10 | Ossuary Caller | Whispering Skull | tiny bug skull with glowing eyes |
| 11 | Skullmite | Milk Skull Tooth | small white tooth on a string |
| 12 | Spider Egg Sac | Unhatched Pearl Egg | pearly egg wrapped in silk |
| 13 | Crypt Spiderling | Silver Spinneret | small silver silk nozzle with thread |
| 14 | Hexcoil Warden (boss) | Warden's Hexcoil | coiled centipede tail with purple runes |

## D. Arena-only gear (11 files)

Champion style: bronze, ivory and deep red cloth, with laurels as the shared sign. Epic pieces look sturdy, Legendary ones precious, Astral ones almost magical (night blue, stars, gold). Names and effects are proposals.

### 13–15. Weapons: 3 columns × 2 rows each, 1536×1024 (cells 512×512)

Each row is one class: Epic, Legendary, Astral.
**Direction:** grip at the lower left, business end at the upper right, like the current weapons. Exceptions: orbs are seen from the front, lanterns hang straight down from a ring at the top, and mortars stand on their base with the barrel to the upper right.

**13. `arena_weapons_1`**

| Cell | Weapon | Class, type | Effect idea | Picture |
|---|---|---|---|---|
| 1 | Laurel Recurve | Ranger, longbow | hits on far foes give 6 stamina | bronze and red wood bow, laurel leaves on the arms |
| 2 | Crowdcaller Repeater | Ranger, crossbow | every third shot is critical | ivory crossbow with a golden lion-ant head |
| 3 | Orbit Crescent | Ranger, boomerang | a miss flies back and can still hit | night-blue star blade, gold edge |
| 4 | Duelist's Prism Wand | Mage, wand | the first skill each battle costs no stamina | slim ivory wand, red prism tip |
| 5 | Stormglass Orb | Mage, orb | critical hits jump to a second foe | glass ball with a golden storm inside |
| 6 | Arbiter's Star Staff | Mage, staff | skills hit 15% harder after a normal shot | dark staff with floating scales of starlight |

**14. `arena_weapons_2`**

| Cell | Weapon | Class, type | Effect idea | Picture |
|---|---|---|---|---|
| 1 | Pitbreaker Hammer | Guardian, war hammer | +20% damage to shielded foes | bronze hammer head with dents and rivets |
| 2 | Champion's Twin-Axe | Guardian, battle axe | hits give 6% of your health as shield | golden double axe, red leather grip |
| 3 | Colossus Maul | Guardian, maul | big hits shake every foe on the ground | giant night-blue stone fist with stars |
| 4 | Victor's Laurel Staff | Healer, bloom staff | healing also gives a small shield | ivory staff with a laurel wreath on top |
| 5 | Mercy Bell | Healer, chime bell | below 30% health, healing is 40% stronger | golden bell with red ribbons |
| 6 | Phoenix Seed Rod | Healer, seed rod | once per battle, survive with 1 health | rod with a burning golden seed |

**15. `arena_weapons_3`**

| Cell | Weapon | Class, type | Effect idea | Picture |
|---|---|---|---|---|
| 1 | Crowdroar Cannon | Bombardier, hand cannon | hits push foes further back | bronze hand cannon with a roaring beetle mouth |
| 2 | Ringmaster's Mortar | Bombardier, mortar | bigger blast | red and gold striped mortar on a wooden base |
| 3 | Grand Finale Launcher | Bombardier, clockwork | every fourth shot fires three | night-blue clockwork launcher with golden gears |
| 4 | Gravepit Scythe | Necromancer, scythe | hits weaken the foe's healing | bronze blade on a bone handle, red cloth |
| 5 | Fallen Champion's Lantern | Necromancer, lantern | minions hit harder after a kill | golden lantern with a ghostly helmet inside |
| 6 | Oathbreaker Hex Staff | Necromancer, hex staff | hits also drain 8 rage from the foe | broken dark crown on a starry staff |

### 16. `arena_accessories`: 4 columns × 4 rows, 2048×2048 (cells 512×512)

Masks are worn on the face: front view, turned slightly to the right, no head inside.

1. **Gladiator Half-Mask** (Legendary mask): bronze face plate with narrow eye slits
2. **Mask of a Thousand Wins** (Astral mask): night-blue mask with golden laurel and stars
3. **Pitwall Shield** (Epic shield): tall battered bronze shield, front view
4. **Sunring Shield** (Legendary shield): round golden shield with a red centre, front view
5. **Showman's Quiver** (Epic quiver): red leather with gold tassels, leaning to the upper right
6. **Laurel Quiver** (Legendary quiver): ivory and gold with laurel leaves, leaning the same way
7. **Ringside Totem** (Epic totem): small carved wooden pillar with a cheering bug face
8. **Judge's Idol** (Legendary totem): golden scales on a stone base
9. **Beastmaster's Horn** (Legendary summoner relic): curved horn with a red strap
10. **Champion's Star Cage** (Astral summoner relic): tiny golden cage with a star creature inside
11. **Medal of the First Ring** (Legendary necklace): heavy gold medal on a red ribbon
12. **Comet Laurel** (Astral necklace): star-shaped gem inside a golden laurel wreath
13. **Knuckle of Victory** (Legendary ring): broad golden ring with a red stone
14. **Eternal Ring** (Astral ring): night-blue ring with a moving star band
15. **Chainbreaker Cuff** (Legendary bracelet): bronze cuff with a broken chain link
16. **Bracer of the Undefeated** (Astral bracelet): night-blue bracer with golden wings

### 17–22. Six armour sets: 2 columns × 2 rows each, 1024×1024 (cells 512×512)

These are drawn directly on the hero, so the angles matter. **No body, head, hand or leg inside. The hero faces right.**

1. **Helmet** (upper left): turned slightly to the right, the face opening empty
2. **Body** (upper right): empty chest armour with neck and arm holes, front view turned slightly right, no sleeves
3. **Glove** (lower left): one glove only, upright, cuff at the top, fingers pointing down, thumb on the right
4. **Boot** (lower right): one boot only, side view, toe pointing right, opening at the top

| # | File | Set | For | Look |
|---|---|---|---|---|
| 17 | `armor_sandrunner` | Sandrunner (Epic, light) | Ranger | tan leather, red scarf, bronze studs, open hood |
| 18 | `armor_skylaurel` | Skylaurel (Astral, light) | Ranger | night-blue leather, golden feathers and laurel |
| 19 | `armor_pitguard` | Pitguard (Epic, heavy) | Guardian, Bombardier | battered bronze plate, red cloth, crest on the helmet |
| 20 | `armor_colossus` | Colossus (Astral, heavy) | Guardian, Bombardier | massive dark stone plate with golden star cracks |
| 21 | `armor_ringoracle` | Ring Oracle (Epic, robe) | Mage, Healer, Necromancer | ivory and deep red robe, bronze circlet as the helmet |
| 22 | `armor_starjudge` | Starjudge (Astral, robe) | Mage, Healer, Necromancer | midnight robe with gold scales and stars, halo crown |

### 23. `arena_back`: 4 columns × 2 rows, 2048×1024 (cells 512×512)

Wings are single wings, cloaks come in two parts.

1. **Banner Wings** (Epic), rear wing: attached at the left edge, spreading to the upper right; red and ivory cloth over bronze ribs
2. **Banner Wings**, front wing: attached at the right edge, spreading to the upper left
3. **Victory Seraph Wings** (Astral), rear wing: attached at the left edge; gold feathers with night-blue tips
4. **Victory Seraph Wings**, front wing: attached at the right edge
5. **Gladiator's Cape** (Epic), hanging cloth only: deep red, frayed lower edge
6. **Gladiator's Cape**, collar only: wide and flat, bronze clasp
7. **Cape of the Undefeated** (Astral), hanging cloth only: night sky with golden laurel border
8. **Cape of the Undefeated**, collar only: gold clasp shaped like a star

## What to send first

1. `icons_arena` and `icons_potions`: energy and potions
2. `arena_hall`, `mode_posters`: arena screen, Waves, Time Attack
3. `training_ground`, `training_dummy`, `monster_book` and the four `rare_` sheets
4. `gauntlet_cards`
5. All gear from section D

You do not need to send sounds, chests, the lucky wheel, card frames, monster pictures or enemy ants. The game has them or I can make them in code.
