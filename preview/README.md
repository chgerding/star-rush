# STAR RUSH NEXT 7.0.0.2.1 – DEV-Upgrades und Boss-Performance

## Behobene Probleme
- Hohes Risiko für Ruckler beziehungsweise Stillstand bei Dauerfeuer und Bossangriffen: Jeder Schuss hat bisher eine eigene Punktlichtquelle erzeugt und nach seinem Verschwinden zwei eigene Grafikmaterialien nicht wieder freigegeben.
- Schuss-Punktlichtquellen entfernt; die Energiegeschoss-Optik bleibt durch leuchtende Meshes bestehen.
- Grafikmaterialien abgeschossener oder ausgelaufener Projektile werden nun explizit entsorgt. Die gemeinsamen Projektil-Geometrien bleiben erhalten, statt versehentlich freigegeben zu werden.
- Trefferblitze arbeiten mit geteilter Geometrie, nur fünf statt zehn Splittern und einer Obergrenze für parallele Effekte. Dadurch sinkt die Last beim Dauerfeuer auf Bosse.

## Entwicklerknopf
- DEV +9 LEVEL verbessert jetzt automatisch und ohne Verschlechterung bereits erworbener Upgrades die Waffe und den Antrieb passend zum Ziellevel.
- Waffenstufe: 1 + floor((Levelindex)/2), bis MK 11; Antrieb: 1 + floor((Levelindex)/3), bis MK 8.
- Direktsprung zu Boss 10: mindestens Waffe MK 5 und Antrieb MK 4.
- Direktsprung zu Boss 20: mindestens Waffe MK 10 und Antrieb MK 7.
- Außerdem volle Lebenspunkte, zwei Sekunden Trefferschutz und aufgeladene Spezialwaffe.
- Boss-Lebenspunkte skalieren schwächer mit Waffen-Upgrades (12 % statt 22 % pro Stufe), damit starke Waffen tatsächlich schneller Schaden verursachen.

## Unverändert
- Zwei Welten (Wüste und Mond) mit 20 Leveln; Alienbosse; volle ULTRA-Grafik; Fahrzeug-Wischauswahl und Waffen; Prinzessin und Abspann.
- Die ältere stabile Hauptversion im Root-Verzeichnis bleibt unverändert.

## Prüfung
- Spielregeln im JavaScript-Test simuliert: DEV Boss 10 und Boss 20, Treffer auf die Endbosse, Explosionen und Übergang in Credits beziehungsweise Sieg.
- JavaScript-Syntax aller Spieldateien und Dateien im GitHub-Repository geprüft.
- Vollständiger iPhone-WebGL-Test ist nicht möglich; die simulierten Prüfungen sind kein Hardware-Benchmark.
