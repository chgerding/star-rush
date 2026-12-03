# STAR RUSH NEXT 7.0.0.2.2 — Kritischer Bosskampf-Absturz behoben

**Absturzursache identifiziert und korrigiert:** Bei der Erzeugung eines gegnerischen Projektils hatte das Render-Modul einen Callback ohne Parameter (`()=>`), verwendete darin aber trotzdem die Variable `o`. Sobald der erste Boss schoss, erzeugte das einen `ReferenceError: o is not defined` und unterbrach die Spielschleife.

## Fix
- Konstruktion der gegnerischen 3D-Projektile verwendet jetzt korrekt `o=>this.createFireball('enemy',o.alien?'moon':'pulse')` und erhält damit die Projektilinformationen für beide Welten.
- Der Fix gilt für alle normalen Bosskämpfe, ausdrücklich **ohne Entwicklerknopf**, und für die Mondwelt.
- Sonst keine Änderung an Spielbalance, Grafik, Welten, DEV +9, Waffen-Upgrades oder Checkpoints.
- Stabile Hauptversion im Root-Verzeichnis unverändert.

## Tests
- Den tatsächlichen, auf GitHub bereitgestellten Renderer-Code mit einem Wüsten-Gegnergeschoss und einem Mond-Gegnergeschoss ausgeführt: beide werden fehlerfrei in ihre 3D-Varianten umgesetzt.
- JavaScript-Syntax aller Spielmodule geprüft.
- Vollständiger echter iPhone-WebGL-Langzeittest ist nicht erfolgt.
