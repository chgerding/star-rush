# STAR RUSH NEXT 7.0.0.2.4 — Mondwetter & Alien-Rettung

## Beide Fehler korrigiert
- **Mondwetter:** Bisher wurden METEOR und LUNAR_DUST nur als Hinweistext angezeigt, aber die Update-Funktion für die Mondwelt ignorierte den Wetterzustand vollständig.
- **Normales Vakuum:** dunkler ruhiger Sternenhimmel, klare Sicht, kein Meteoritenregen und kein Mondstaub.
- **Meteoritensturm:** aktive Meteoritenspuren, deutlich stärkere und schnellere Sternschnuppen, abweichende Himmelsfarbe und Beleuchtung.
- **Mondstaubsturm:** wandernde Staubwolke, Staubpartikel, grauvioletter Himmel, starke Sichttrübung und weniger sichtbare Sterne.
- **Alienprinzessin:** Falsche CSS-Positionierung der Alien-Rettungsszene korrigiert. Statt position:relative nimmt die Szene jetzt wieder den vorgesehenen Bildschirmbereich ein.
- **Sequenz nach Level 20:** Die Alienprinzessin samt Herz, Gleiter und Alien-Helfer wird erst als eigenständige, bildschirmfüllende Rettungsszene für 8,5 Sekunden eingeblendet. Erst danach wird die Szene verkleinert und der eigene Abspann gestartet.
- Die Szene verwendet weiter die bestehende selbst gezeichnete Alienprinzessin und das grafische Hologramm-Herz.

## Unverändert
Alle 20 Level, Waffen, Fahrzeugwahl, DEV +9, Bosskämpfe, Alien-Modelle, Explosionen, Checkpoints, Welt 1 und ihr Abspann bleiben wie in Version 7.0.0.2.3. Die stabile Hauptversion im Root-Verzeichnis bleibt unverändert.

## Prüfungen
- Simulierter Boss-10-Abspann → Mondwelt → Level 20 → Alienprinzessin als eigenständige Szene → automatisch 8,5 Sekunden später Abspann.
- Tatsächliche updateMoon-Methode separat mit VACUUM, METEOR und LUNAR_DUST ausgeführt; unterschiedliches Verhalten der Effekte überprüft.
- JavaScript-Syntax aller Spieldateien und GitHub-Upload überprüft.
- Kein echter grafischer iPhone-WebGL-Test.
