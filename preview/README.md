# STAR RUSH NEXT 7.0.0.3.2 — 30 progressively harder bosses and quicker endings

## More challenging boss fights
- **Every boss gets stronger than the preceding boss**, even at level boundaries between Desert (10→11) and Moon (20→21). Base health uses the absolute level index instead of restarting in each world.
- Boss health progression: `(110 + levelIndex*17) * (1.12 + levelIndex*.065 + levelIndex²*.0008)` times difficulty and the existing gun upgrade scaling. Every subsequent boss has higher health when measured at the same player upgrade setting.
- Attack aggression increases continuously by 7% per level index, with shorter time between attacks and shorter warning intervals.
- Incoming projectiles gain 2.4% extra velocity per level index. Boss movement remains animated as before.
- Starting around boss 7, attacks gain additional successive bursts: one volley in levels 1–6, two in 7–12, three in 13–18, four in 19–24 and five in 25–30. Volleys have gaps to dodge and vary their aim across repeated shots.
- Hard cap of 36 simultaneous boss projectiles, preserving mobile performance.
- All existing weapons, upgrades, DEV jumps, opponents, environments and boss models remain.

## Endings start sooner
- Boss defeat waits at most 3.25 seconds for the explosion transition, down from a maximum of 4.3 seconds.
- Alien rescue intro reduced from 8.5 to 4.9 seconds before rolling its credits.
- Zombie rescue intro reduced from 9.0 to 5.2 seconds.
- All three credits now scroll in ~21–22 seconds (previously 35–37 seconds); the World 1 next-world question appears at 24 seconds rather than 35, the World 2 question at 33 rather than 49.
- Princess scenes, jokes, credits content and subsequent world choices remain unchanged.

## Verification
- Static JS syntax passed for all game modules.
- Simulated continuous-fire defeats for bosses 1, 6, 10, 11, 16, 20, 21, 26 and 30; each finished successfully.
- Checked all sampled boss health totals and aggression values increase across world boundaries.
- The previous favicon, 180x180 iPhone home-screen icon, manifest and stable main game remain unchanged.
- True mobile browser performance cannot be conclusively verified without an iPhone run.
