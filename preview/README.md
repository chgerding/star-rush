# STAR RUSH – World 1 Next-Gen Preview · 7.0.0.0.2

Isolierte spielbare Vorschau: `https://chgerding.github.io/star-rush/preview/`

Die bisherige `index.html` auf dem Root-Pfad wird nicht überschrieben.

## Struktur

- `index.html`, `ui.css`: responsive iPhone-HUD, Menü und Touchsteuerung
- `src/game.js`: Welt-1-Gameplay, Checkpoints, Bosskämpfe, Touch/Neigung, UI
- `src/engine.js`: WebGL-2-Renderer, adaptive Renderauflösung, Kamera, Projektile und Partikel
- `src/world.js`: eigenständige Landschafts-Meshes, Vertex-Farben mit Schnee, Straßen- und Sandtexturen, Wetter und Instanzen
- `src/models.js`: überarbeitete Fahrzeug- und Panzergeometrien, Stilmaterialien und Animationen
- `src/config.js`: Konfiguration, Speicheradapter und Versionsschema

## Sicherheit

Die bisherige Version wird unverändert weiter betrieben. Der Schlüssel `starRushCheckpoint5` wird nur gelesen. Die Vorschau speichert unter `starRushNextWorld1Preview`; kein bestehender Spielstand wird überschrieben.

## Funktionsumfang und Grenzen

Die Vorschau enthält die 10 Level der Wüstenwelt mit drei Bossfamilien, levelabhängigen Varianten, Vorwarnungen für gezielte und breit gestreute Angriffe, Feuerbällen mit räumlicher Kollision und Wetterwechseln. Die restlichen neun Welten bleiben in der veröffentlichten stabilen Version verfügbar. Die Fahrzeuge sind aus individuellen Geometrie-Baugruppen konstruiert; externe hochwertige glTF-/GLB-Assets, KTX2 und WebGPU sind **noch nicht integriert**. Das Render-Backend ist bewusst WebGL 2, da Browserkompatibilität und iPhone-Test Vorrang haben. Three.js wird über das feste CDN-Release `0.180.0` geladen.

## Testhinweise

1. Start mit iPhone Safari / Desktop Chrome
2. Touch/Neigung, Boost, Feuer, Hauptmenü/Retry, Checkpoint
3. Real/Comic, Performance/Balanced/Ultra, Regen/Nebel/Schnee/Hagel
4. Boss 1–10: Angriffslücken und Reaktionszeiten, Treffer/Feuerballreichweite
5. Leistung: Browser-Konsole und FPS prüfen; Renderqualität reduziert bei dauerhaft niedriger Bildrate

Eine visuelle Abnahme auf einem echten iPhone ist zusätzlich erforderlich.
## 7.0.0.0.2
- Zehn neue, deutlich verschieden aufgebaute Wüstenbosse (Buggy, Panzer, Doppelturm, Hover, Spinnenläufer, Raketenwagen, Bohrer, Artillerie, Railgun und Festung)
- Erhöhter Boss-Widerstand und mehr Treffergefahr mit weiterhin ausweichbaren Salven
- Explosionsphase mit 3D-Trümmerteilen nach Bossbesiegung
- Animierte Rettung der Prinzessin und Abspann nach Level 10 (Welt-1-Vorschau)
