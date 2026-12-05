# STAR RUSH NEXT 7.0.0.3.6 — Kritischen Startfehler behoben

## Ursache
Seit dem Umbau des Antriebsfeuers in Version 7.0.0.3.4 wurde versehentlich in `src/models.js` der benannte Export von `createPlayer` auf die neue Hilfsfunktion `makeThrusterFlame` verschoben. Die Engine importiert jedoch `createPlayer`, wodurch bereits das Laden des JavaScript-Modulgraphen fehlschlug. Dadurch blieb der HTML-Status auf „Initialisiere Grafik ...“ stehen, das Menü-Swipe reagierte nicht und das Spiel konnte nicht starten.

## Korrekturen
- `src/models.js`: `export function createPlayer` wiederhergestellt; `makeThrusterFlame` ist intern, und die vorhandenen Plasmaflammen bleiben erhalten.
- `src/game.js` und `src/engine.js`: Versionsparameter an kritischen Imports, um alte Moduldateien im Browsercache nicht weiterzuverwenden.
- `index.html`: Version und Modul-URL aktualisiert.
- Alle drei Racer und ihre Swipe-Funktion sowie sämtliche 30 Level, Boss-Anflüge, Schild-Upgrades, Flammeneffekte, drei Welten, DEV +9 und Prinzessinnen-Finali bleiben erhalten.

## Prüfung
- Die benannten Imports sämtlicher lokalen JavaScript-Module wurden mit ihren tatsächlichen Exporten verglichen: alle vorhanden.
- Alle Spielmodule auf Syntax geprüft.
- Startfähigkeit ist auf Importebene behoben. Ein vollständiger Safari-/WebGL-Test auf echtem iPhone ist noch offen.
