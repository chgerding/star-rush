# STAR RUSH NEXT 7.0.0.3.4 — Shield upgrades, left HUD and organic boss arrivals

## Schild wird bei jedem Antriebsupgrade besser
- Boost-Beginn schaltet ab Antrieb MK 5 den Schild frei; jede höhere Stufe erhält Verbesserungen.
- Schilddauer wächst von 0,75 s (MK 5) auf 2,19 s (MK 11), plus steigende Trefferkapazität.
- Schild absorbiert ab MK 5 einen, ab MK 7 zwei, ab MK 9 drei und ab MK 11 vier Treffer.
- Schild-Abklingzeit sinkt von 10 s (MK 5) auf 5,2 s (MK 11).
- Die bestehende zusätzliche Dashfunktion ab MK 10 bleibt erhalten.

## Links angeordnete Statusbalken
- Boost-Energie und Schutzschild als horizontale Balken im linken HUD unterhalb der Integritätsanzeige, mit Text und Prozent beziehungsweise Trefferzahl.
- Schildbalken lädt nach Aktivierung visuell wieder auf. Während aktiven Schilds zeigt er Schutzdauer und verbleibende absorbierbare Treffer.
- Waffenstatus bleibt separat erhalten.

## Triebwerksfeuer
- Rechteckige Abgasquader aller drei Spielerschiffe durch offene, kegelförmig zulaufende, transparent leuchtende Plasmaflammen ersetzt.
- Zwei additive Farb-/Leuchtschichten mit animierter Länge und Breite: länger beim Boost.
- Keine zusätzlichen dynamischen Lichter an jedem Partikel, um Mobilgeräte zu schonen.

## Boss kommt aus der Ferne
- Beim Bossstart werden vorhandene Gegner, Items, eigene Geschosse und gegnerische Geschosse nicht mehr gelöscht.
- Bosse werden weit hinten bei Z=-125 erzeugt, fliegen ungefähr 2,6 Sekunden bis Z=-48 nach vorne und beginnen dort erst ihre Angriffsmuster.
- Einmal begonnen, werden keine weiteren normalen Gegner neu erzeugt; bereits vorhandene Gegner und Gegenstände bewegen sich weiter und können wie zuvor getroffen, eingesammelt und abgeschossen werden.
- Die 3D-Engine rendert den Boss mit der dynamischen Entfernung und führt dessen Lichtquelle mit; Spielerangriffe treffen ihn entsprechend seiner tatsächlichen Z-Position.

## Tests
- Simulierte Antriebe MK 1, 5, 7, 9 und 11 auf Schilddauer, Aufladezeit, Trefferkapazität und Trefferabsorption geprüft.
- Bossauftritt samt vorhandener Gegenstände und Fahrt zur Kampfposition im echten Spielcode simuliert.
- 3D-Mesh-Quellcode und JavaScript-Syntax aller Spieldateien geprüft.
- Die 30 Level, Welt 1–3, Waffen-Upgrades, DEV +9, drei Prinzessinnen-Finali, App-Icon und stabile Hauptversion bleiben erhalten.
- Echter iPhone-WebGL-Langzeittest ist nicht erfolgt.
