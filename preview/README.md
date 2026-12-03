# STAR RUSH NEXT – Version 7.0.0.1.0

Performance-Fokus für Smartphones bei weitgehend erhaltener Darstellung von Version 7.0.0.0.9:

- Alle zusätzlichen Wüsten-Instanzen (Felsen, Kakteen, Geröll, Sträucher, Reflektoren) scrollen nun direkt auf der GPU statt durch Hunderte Matrix-Aktualisierungen auf der CPU.
- Schattengenerierung für kleine Landschaftsdetails deaktiviert. Wichtigere Schatten bleiben in BALANCED/ULTRA erhalten.
- Schattenauflösung in BALANCED von 2048 auf 1024 Pixel reduziert; ULTRA 2048, LEICHT 512 (dort dynamische Sonnenschatten abgeschaltet).
- BALANCED rendert auf Mobilgeräten mit begrenzter Pixeldichte 1,25 statt 1,4, ULTRA 1,8 statt 2,0 und LEICHT 0,9 statt 1,0.
- Automatischer Wechsel auf LEICHT nach drei Sekunden unter 43 FPS statt erst nach fünf Sekunden unter 29 FPS.
- Doppelte Textur-/Terrain- und Schatteninitialisierung beim Spielstart vermieden.
- Keine Änderungen an Spielbalance, Bossen, Abspann oder Spielständen.

Die JavaScript-Syntax ist geprüft, die tatsächliche Bildrate muss noch auf dem Zielgerät gemessen werden.
