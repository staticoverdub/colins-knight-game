# Colin's Knight Game

A pixel-art browser adventure designed by **Colin** — a Two Tails Games production.

Play it: https://staticoverdub.github.io/colins-knight-game/

- **Controls (keyboard):** WASD / arrows to move · Space to swing · E to talk/open · Q for a potion · P to pause · F for fullscreen
- **Controls (phone/tablet):** left thumb to move · red button to swing · TALK to talk/open · potion button to drink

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

Test shortcuts: `?skip&name=Colin&zone=forest2&sword=3` jumps straight into an area (zones: town, forest1, forest2, forest3, swamp); `&touch` forces the phone controls.
