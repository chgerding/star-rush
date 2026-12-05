# STAR RUSH NEXT 7.0.0.3.1 — harder battles and Home Screen icon

## Difficulty upgrade (all 30 levels)
- Enemies approach faster and shoot more frequently; several formerly passive zombie types can now fire occasionally.
- More enemy squads spawn, with a tighter default interval between opponents.
- Bosses attack more frequently and fire noticeably quicker projectiles. Targeting, fan, and special patterns have slightly shorter telegraphs and more threatening shot spreads, but still provide dodge gaps.
- Enemy pressure gradually increases from level 1 to 30. A capped maximum number of concurrent enemy shots keeps the load predictable on mobile devices.
- Boss hit points increased slightly, while weapon progression, DEV +9 upgrades, save format, difficulty presets, all levels, environments and cutscenes are unchanged.
- Basic hit invulnerability adjusted slightly to increase challenge without removing hit feedback.

## Website/Home Screen icon
- Original STAR RUSH icon: futuristic white/red spacecraft with cyan cockpit, twin lasers, blue planet and colorful three-world accents.
- Files: `icon.svg` for standard browser tabs, `apple-touch-icon.png` (real 180x180 PNG) for iPhone home-screen shortcuts, `manifest.webmanifest` for installable app metadata.
- `index.html` in the preview includes `rel=icon`, `rel=apple-touch-icon`, `rel=manifest`, and the Apple Home Screen app title `STAR RUSH`.
- On iPhone: open the preview in Safari → Share → Add to Home Screen. If an old Home Screen shortcut lacks the icon, remove that shortcut and add it again.
- The stable main game at the repository root is not modified.

## Verification
- JavaScript syntax checked.
- Simulated continuous-fire boss encounters in worlds 1, 2 and 3 passed.
- GitHub PNG/icon files and linked webpage metadata verified.
- A real gameplay/performance test on iPhone is still required.
