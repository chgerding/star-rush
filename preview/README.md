# STAR RUSH NEXT 7.1.0 — BOSS EVOLUTION (erste Entwicklungsversion)

Die **Hauptversion 7.0.0.3.7** liegt unverändert in `stable/`. Der GitHub-Branch `backup/star-rush-next-7.0.0.3.7` ist ein zusätzlicher kompletter Wiederherstellungspunkt. Alle nachfolgend genannten Änderungen gelten ausschließlich für `preview/`.

## 30 individuelle Bossmechaniken

Diese erste Fassung der Boss-Evolution gibt allen 30 Gegnern eine eigene Datenkonfiguration in `src/boss-patterns.js` und verbindet sie mit der Live-Kampfsteuerung. Jede Bossphase benutzt neue Angriffsmuster mit eigenem Vorwarntext.

| Level | Boss | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|---|
| 1 | SANDWOLF | Gezielte Salven | Schnelle Ramm-Salven | — |
| 2 | BASTION | Panzerungsfeuer | Hauptkanone | — |
| 3 | RAVAGER | Trümmerhagel | Säge-Schockwellen | — |
| 4 | MIRAGE-X | Ablenkungsfeuer | Schnelles Teleportieren | — |
| 5 | SKORPION | Verfolgender Stachel | Scheren-Fächer | — |
| 6 | ROCKET LORD | Zielsuchende Raketen | Mehrfachsalve | — |
| 7 | DRILL TITAN | Untergrund-Schockwellen | Bohrsalven | — |
| 8 | DONNERSTUHL | Elektrobeschuss | Schockimpulse | — |
| 9 | RAILFANG | Einzelner Railgun-Laser | Doppel-Railgun | — |
| 10 | WÜSTENKAISER | Geschütz-Batterien | Kreuzfeuer | Reaktorfeuer |
| 11 | GRULTH | Sprungsalven | Schockwellen | — |
| 12 | VESPERA | Netz-Beschuss | Alien-Spinnen | — |
| 13 | NEXXOR | Teleport-Schüsse | Energie-Gitter | — |
| 14 | KNOCHENFRESSER | Knochen-Projektile | Kieferattacke | — |
| 15 | KRAXX | Nachwuchs | Brut-Schwarm | — |
| 16 | BLUTMOND-SCHRECK | Sturzflug-Salven | Blutmond-Wellen | — |
| 17 | MORPHOS | Jägerform | Panzerform | Energieform |
| 18 | DIE LEERE | Seitliche Schwerkraft | Schwarzes Loch | — |
| 19 | XANTHUL | Waffenarm-Salven | Kreuzfeuer | — |
| 20 | MOND-TYRANN | Energiekristalle | Mondbeben | Brustreaktor |
| 21 | GRABKRIECHER | Untergrund-Schock | Grab-Hände | — |
| 22 | DER FAULIGE HENKER | Axtschlag | Dreifach-Axt | — |
| 23 | KNOCHENBRECHER | Knochenhagel | Skelett-Beschwörung | — |
| 24 | BLUTGRÄFIN | Fledermaussalven | Begrenzter Lebensraub | — |
| 25 | DIE VERLORENE MEUTE | Zombie-Rudel | Rasende Meute | — |
| 26 | NEBELWÜTER | Nebel-Projektile | Geister und Lenkschüsse | — |
| 27 | FRIEDHOFSWÄCHTER | Grabstein-Salven | Steinspeere | — |
| 28 | SEELENFRESSER | Schwebende Seelen | Seelenjäger | — |
| 29 | DER PESTKÖNIG | Giftangriffe | Pest-Zombie-Hilfe | — |
| 30 | DER UNTOTENKAISER | Schwertwellen | Elite-Untote | Finale Energiesalven |

## Schwachstellen und Spielbalance

- Jedes Bossmodell hat zwei bis vier separat angreifbare, leuchtende Schwachstellen.
- Beim Treffer auf eine Schwachstelle wird zusätzliches Bauteil-Leben abgezogen.
- Zerstörte Schwachstellen verschwinden, geben dem Boss einen kurzen zusätzlichen Schadensabzug und reduzieren sekundäre Angriffe.
- Die Lebenspunkte des Bosses bleiben durchgehend beschädigbar, damit kein Spieler ohne Spezialwaffe feststeckt.
- Die Leiste zeigt Boss-Leben, Phase und verbleibende Schwachstellen.
- Alle Angriffe werden mit klaren Textwarnungen angekündigt; die gefährlichen Salven haben Ausweichlücken.

## Performance-Grenzen

- Maximal **36 gleichzeitig existierende Bossprojektile** und höchstens **3 beschworene Hilfsgegner**.
- Maximal vier kleine geometrische Trefferpunkte am Boss; keine Punktlichter pro Trefferpunkt.
- Wiederverwendung des bestehenden Geschoss- und Gegnersystems statt dreißig zusätzlicher Partikel-Engines.
- Umfangreiche Effekte nur aus wenigen vorhandenen Meshes.
- Die Blutgräfin kann sich nicht unbegrenzt heilen.

## Teststatus / wichtige Abgrenzung

- Alle 30 Bosse wurden über die echte Spiellogik mit simulierter Dauerfeuersteuerung besiegt und erreichten mindestens ihre zweite Phase.
- Bosse 10, 17, 20 und 30 erreichten die zusätzliche dritte Phase.
- Geprüfte Maxima: 24 aktive Bossgeschosse, 3 beschworene Hilfsgegner.
- Das sind automatisierte Logiktests, **kein** realer WebGL-/Safari-/iPhone-Bildraten-Test.
- Dies ist bewusst die **erste Version**: Taktische Unterschiede, Warnungen, getrennte Trefferpunkte und Beschwörungen sind implementiert. Spektakuläre individuelle Zwischensequenzen, physikalische Bodenzerstörung, detailgetreue Hologramm-Klone oder modellierte abreißende Gliedmaßen gehören noch nicht zu dieser Fassung.
