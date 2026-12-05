# STAR RUSH NEXT 7.0.0.3.5 — Fahrzeugauswahl im Hauptmenü repariert

## Fehlerbehebung
- Die drei Racer (SAND VIPER, TWIN SPEAR, TITAN HAMMER) werden wieder zuverlässig in der Fahrzeugauswahl angezeigt und per horizontalem Swipe gewechselt.
- Das Hauptmenü verwendet nun auf kleinen iPhone-Bildschirmen ein scrollbares Layout mit korrekt zugänglichem oberen Bereich, statt den Fahrzeugkarussell-Bereich bei zu hohem Inhalt abzuschneiden.
- Die Fahrzeugauswahl hat zusätzlich direkt antippbare Pfeile links und rechts. Die Pfeiltasten auf der Tastatur funktionieren weiterhin.
- Schon beim Laden der Hauptseite wird ein SAND-VIPER-SVG direkt im HTML dargestellt, auch wenn die JavaScript-/WebGL-Initialisierung noch nicht abgeschlossen ist.
- Bei Menü-Rückkehr oder erneutem Binden wird nur ein Satz Swipe-Handler registriert; keine doppelten Bewegungen.
- Die bestehende Auswahl im Hangar bleibt erhalten.

## Tests
- Echte Karussellfunktionen aus `game.js` im isolierten JS-Test ausgeführt: Startanzeige SAND VIPER, Swipe auf TWIN SPEAR, Pfeil zu TITAN HAMMER und zurück; mehrmaliges Binden legt keine zusätzlichen Handler an.
- Prüfung aller Spielmodule auf JavaScript-Syntax; GitHub-HTML, neue CSS-Regeln und Versionsnummer überprüft.
- Die drei Welten, 30 Level, Boss-Anflug, Schild-Upgrades, Flammeneffekte, Prinzessinnen-Finali, DEV +9 und Home-Screen-Icon bleiben unverändert.
- Echter grafischer Safari-/iPhone-Test steht weiterhin aus.
