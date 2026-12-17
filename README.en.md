# Wuyin Mountain · 雾隐山

[简体中文](README.md) · **English**　|　[Play in English](https://chaojizhinengti.github.io/Wuyin-Mountain/?lang=en) · [Watch the 38-second trailer](https://chaojizhinengti.github.io/Wuyin-Mountain/trailer/?lang=en) · [Download for offline play](https://github.com/chaojizhinengti/Wuyin-Mountain/releases/download/v1.0.0/Wuyin-Mountain-v1.0.0.zip)

[![Two Swallow Seals. A mountain inn overlooks a waterfall.](media/wuyin.jpg)](https://chaojizhinengti.github.io/Wuyin-Mountain/?lang=en)

Ten years ago, Shen Yan’s father took an escort job. The contract named just one person, Yue Ling. Now she has arrived at Tidewatch Inn with half a Swallow Seal from her mother. How did the other half end up in Shen Yan’s hands?

*Wuyin Mountain* is a **single-player action RPG** for desktop and mobile browsers. As Shen Yan, you travel with Yue Ling. Choose which mountain seal to break first and whether to take the trail or cross the lake by boat.

## Two ways to hold your phone

Steer with the left stick and drag on the right to move the camera. Tap the button beside the minimap for fullscreen. Rotate the phone during play and the controls rearrange without restarting your journey.

<table>
<tr>
<td width="25%" align="center"><a href="media/mobile-portrait.jpg"><img src="media/mobile-portrait.jpg" width="100%" alt="Portrait view of the two travelers on Mirror Bridge with the stick and six controls below"></a></td>
<td width="75%" align="center"><a href="media/mobile-landscape.jpg"><img src="media/mobile-landscape.jpg" width="100%" alt="Landscape view of an eight-hit Twin Seal combo at Cloudrest Pass"></a><br><br><strong>Cloudrest Pass · Eight hits</strong><br>Dodge the red circle, fill all three Ink marks and tap Twin Seal to strike together.</td>
</tr>
</table>

Both images come from one session with mobile touch emulation in Chrome. Click either image to see the original. [Scan to play](media/play.png) · [See both layouts](https://chaojizhinengti.github.io/Wuyin-Mountain/trailer/?lang=en#mobile)

## From the inn to the altar

| [![Watching the falls from Mirror Bridge](media/crossing.jpg)](media/crossing.jpg) | [![Shen Yan and Yue Ling](media/companions.jpg)](media/companions.jpg) |
| --- | --- |
| **Start at the inn.** Share tea with Uncle Wen or find Qinglu at the pier to hear the story of two paper swallows. | **Protect Yue Ling.** Watch for a closing red circle. Use Guard when a Stalker lunges at her to preserve her wards. |
| [![Riding side by side](media/riders.jpg)](media/riders.jpg) | [![Two swallows converge](media/resonance.jpg)](media/resonance.jpg) |
| **Pick a route.** Mark Cloudrest Pass, Maple Ravine or Old Bell Tower on the map. Ride the trail or take a shortcut by boat to West Ferry. | **Interrupt a charge.** Build Ink with a string of slashes. Use Ink Rise to interrupt a lunge, then catch several enemies in a single Twin Seal. |
| [![Kingfisher at the pier](media/kingfisher.jpg)](media/kingfisher.jpg) | [![Nightfall Altar in autumn](media/summit.jpg)](media/summit.jpg) |
| **Follow the wildlife.** Watch for a kingfisher near the water. Photo mode lets you record seven species and take portraits of both travelers. | **Climb to Nightfall Altar.** Break all three seals before you ascend. After the ending, return to find all seven keepsakes and turn them over in 3D. |

[Download all 9 originals, including two 4K images](https://github.com/chaojizhinengti/Wuyin-Mountain/releases/download/v1.0.0/Wuyin-Mountain-Screenshots.zip) · [Download the bilingual 1080p trailer](https://github.com/chaojizhinengti/Wuyin-Mountain/releases/download/v1.0.0/Wuyin-Mountain-Trailer.mp4)

## Playing the game

- [Auto](https://chaojizhinengti.github.io/Wuyin-Mountain/) · [简体中文](https://chaojizhinengti.github.io/Wuyin-Mountain/?lang=zh) · [English](https://chaojizhinengti.github.io/Wuyin-Mountain/?lang=en). Chinese browser locales start in Simplified Chinese. Other locales start in English. Switch on the loading screen or in the pause menu. Choose Auto to follow the browser again. Signs and ornamental seals retain their Chinese calligraphy.
- On desktop, extract the offline download and open `雾隐山.html` in your browser. On mobile, use the play link in your system browser. Fullscreen support varies by browser.
- Saves are local to your browser. A different device, site address or offline copy can have its own progress.

| Action | Keyboard and mouse |
| --- | --- |
| Move, look, zoom | W A S D, drag, scroll |
| Dodge, sprint, jump, plunge | Tap Shift, hold Shift, Space, J in the air |
| Combo, Ink Rise, Guard, Twin Seal | J (hold), K, E, Q |
| Lock on, recenter | Tab, R |
| Talk, pick up, board or leave a boat | F |
| Mount or dismount, auto-run or follow a riding route | X, T |
| Map, photo mode, hide HUD | M, C, G |
| Weather, sound, pause or back | V, H, Esc |

In photo mode, use 1 or 2 for either traveler, 3 for expressions, 4 for a portrait of both, 5 for wildlife and 6 for tracks. Press Enter to save the image.

## Running from source

Use Node.js, tested with version 24. The build uses built-in modules only. Three.js is included in the repository, so there is no package installation step.

```sh
git clone https://github.com/chaojizhinengti/Wuyin-Mountain.git
cd Wuyin-Mountain
node build.cjs
node build.cjs --web
```

The first build produces `dist/雾隐山.html` for offline play. The second creates `dist/site/` for static hosting. Serve the whole directory together. The site root and `mountain/` both open the same game.

| Area | Source |
| --- | --- |
| Controls, combat and story | [Game loop](main/engine.js) · [Combat and quests](main/tale.js) · [Cinematics](main/cinema.js) |
| Language and UI | [Locale selection](main/language.js) · [Controls](main/strings.en.json) · [Dialogue](main/stories.en.json) · [Touch and menus](main/interface.js) |
| Characters and landscape | [Animation](actors/couriers.js) · [Character data](cast/finished/) · [Terrain](main/land.js) · [Forest](forest/forest.js) |
| Lighting, water and audio | [Sky](sky/) · [Water](main/water.js) · [Music](actors/audio.js) · [Ambience](sound/ambience.js) |

Three.js renders the scene with WebGL 2. WebGPU accelerates clouds, sunlight and ripples on supported systems. Enable hardware acceleration in a WebGL 2 browser. If startup fails, try [Performance mode](https://chaojizhinengti.github.io/Wuyin-Mountain/?lang=en#light). The browser prepares meshes, textures and shaders locally. Frame rate varies with hardware and graphics settings.

`assets/packed/` contains the geometry, textures and other data used by game modules. At build time, `build.cjs` replaces each `@asset(...)` marker with its corresponding data. All runtime assets ship with the game.

## Credits and licensing

The project owner credits the **GTP-6.3Astra** large model for generating *Wuyin Mountain*.

- The game code uses the [MIT License](LICENSE). Retain the copyright and permission notices when distributing copies.
- Original artwork, models, animation, music, sound effects, screenshots and the trailer use [CC BY 4.0](ASSETS.md). Commercial use and adaptations are welcome with attribution, a license link and an indication of changes.
- Three.js retains its [original MIT license](actors/three-license.txt).
