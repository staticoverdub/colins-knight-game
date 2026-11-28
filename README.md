# Colin's Knight Game

A pixel-art browser adventure designed by **Colin** — a Two Tails Games production.

Play it: https://staticoverdub.github.io/colins-knight-game/

- **Controls (keyboard):** WASD / arrows to move · Space to swing · Shift to dash · E to talk/open · Q for a potion · C for the bow · V for a bomb · P to pause · F for fullscreen
- **Controls (phone/tablet):** left thumb to move · red button to swing · blue button to dash · TALK to talk/open · potion button to drink · ITEM/SWAP for bow & bombs
- **Language:** English / 한국어 toggle on the title screen and pause menu (text *and* voices)
- **iPhone/iPad:** Share → Add to Home Screen to play fullscreen

## The story
**Act I:** goblins and slimes threaten Treetown. Fight through the Whispering Woods, Sunset Glade, the Goblin Encampment (Grukk the Warchief), the Twilight Thicket and the Haunted Ruins to the GIANT GOBLINSLIME.

**Act II: The Shadow of the Dark Knight.** Malgrim, Treetown's fallen champion, has stolen the Elder Tree's four Heartseeds. Recover them from the Crystal Caves (Crystal Golem → bombs), Frostpeak (Yeti King → bow) and the Ember Volcano (Ember Dragon), then climb the Elder Tree to the Sky Castle for the final duel.

**Guild & Gear update.** Captain Rook's Adventurers' Guild posts endless procedural side jobs (hunts, gathering, lost items, named bounty monsters) that pay coins and, every third job, a Piece of Heart. Bramble's Forge sells armor (Leather → Chainmail → Knight's Plate) and shields (Iron → Hero). Heart Containers drop from every boss, and every treasure chest holds a Piece of Heart (four make a new heart). New undead: bone-throwing Skeletons that rebuild themselves, Wraiths that strike from behind, and the necromancer Lich. All the townsfolk now talk (English & Korean). There are a few Daegu-flavored easter eggs hidden around too.

**The Chronicle.** Wendel, a wandering bard, follows your knight and writes a storybook of *your* playthrough: the real days you played, every land you reach, each boss (and how many tries it took), close calls, falls, bounties, gear and pets. Big moments are captured straight from the game and painted in a storybook style. Read it from the pause menu, and share any page as an image. (`js/chronicle.js`)

**Worn gear.** The knight now wears what you buy. There are four armor looks (Squire → Leather → Chainmail → Knight's Plate), each a full set of walk/swing/dash animations. The sword and shield are painted in key colors (green/magenta) and recolored live to the gear you own (iron/steel/flame swords; wood/iron/hero shields), so 4 sprite sets cover all 36 combinations (`js/gear.js`, art in `assets/art/knight_gear`).

## Credits
- Game Director & Designer: Colin
- Executive Producers: Maki & Ryoshi
- Pixel art: PixelLab · Voices & sound: ElevenLabs · Music: Suno · Code: Claude

## Run locally
Browsers block audio/image reads from `file://`, so serve the folder:

```sh
python3 -m http.server 8765
# open http://127.0.0.1:8765
```

Test shortcuts: `?skip&name=Colin&zone=forest2&sword=3` jumps straight into an area (zones: town, forest1, forest2, camp, forest3, ruins, swamp, caves, frost, volcano, sky1, sky2); add `&act2` to start with Act II unlocked (bombs, bow, Ryoshi as sidekick) and `&seeds=stone,ice,fire` for Heartseeds; `&touch` forces the phone controls.

Code lives in `js/lang.js` (all text + voice script, English & Korean), `js/game.js` (engine + Act I), `js/act2.js` (Act II), `js/guild.js` (economy, hearts, armor, the Guild's side jobs, townsfolk voices, easter eggs) and `js/undead.js` (skeleton, wraith, lich).

Sprites are loaded from packed atlases in `assets/atlas/`. After adding or changing any art, rebuild them with `python3 tools/pack_atlas.py` (the game falls back to the loose PNGs for anything not in the atlas).
