# STAR RUSH NEXT 7.0.0.3.3 — Motor & Waffen-Evolution

## Motor / Antrieb
- Höhere MK-Stufe sorgt jetzt für **direkt schnellere seitliche Reaktion** auf die Neigungssteuerung; höhere Motor-Upgrades bringen spürbare Wendigkeit.
- Neuer Boost-Energievorrat: ab MK 1 ca. 1,59 Sekunden, bis MK 11 ca. 3,99 Sekunden pro voller Ladung. Nach dem Loslassen lädt sich der Boost automatisch wieder auf; höhere Stufen laden schneller.
- Boost-Geschwindigkeitszuschlag wächst mit der Motorstufe.
- Ab Antrieb MK 5: eine kurze, sichtbar grün schimmernde Schutzblase beim Aktivieren des Boosts (mit 9 Sekunden eigener Abklingzeit).
- Ab Antrieb MK 10: ein schneller seitlicher Hyper-Dash in Neigungsrichtung, beim Boost-Aktivieren gemeinsam mit dem Schutzschild.
- Im HUD werden Antrieb-MK, Boost-Energie, Schildstatus und aktuelle Waffe angezeigt.

## Waffen-Evolution MK 1–16
| MK | Waffen-Typ | Besonderheiten |
| --- | --- | --- |
| 1–2 | Basislaser | Laufende Verbesserung von Schaden und Geschossgeschwindigkeit; Fahrzeuggrundcharakter bleibt |
| 3–4 | Doppelfeuer | Zwei Kanonen; Spezialwaffe ab MK 3 |
| 5–7 | Streufeuer | Drei sichtbare Energiegeschosse mit größerer Abdeckung |
| 8–10 | Durchschlagslaser | Zwei längere, helltürkise Laser, die mehrere Gegner treffen und gegen Bosse zusätzlich wirken |
| 11–13 | Zielraketen | Laser und separat automatisch zielsuchende orange Energieraketen mit Flächentreffer |
| 14–16 | Ultimative Energie | Drei große violett-türkise Energiegeschosse mit Durchschlag und begrenztem Flächenschaden, plus Zielrakete |

- Jeder Ausbau innerhalb der Stufen verstärkt Schaden, Geschwindigkeit und Spezialattacken; aktuelle Stufe und nächste Freischaltung sind im Hangar beschrieben.
- Auf Mobilgeräten bleiben maximal 34 eigene Projektile gleichzeitig aktiv; höchstens drei zusätzliche Gegner werden pro Flächenexplosion getroffen, um die Grafik-Last zu begrenzen.
- Der Spezialangriff skaliert weiterhin mit Waffenstufen und wird bei hohen Stufen zusätzlich verbessert.
- Boss-Lebenspunkte und Angriffslogik bleiben erhalten. Die stärkeren Waffen helfen tatsächlich dabei, Bosse schneller zu besiegen.

## Regressionstests
- Simulierte Bosskämpfe für Waffen MK 1, 3, 5, 8, 11, 14 und 16 erfolgreich durchgespielt.
- Gegen denselben Boss erreichten Waffen MK 1 → 16 deutlich kürzere Kampfzeiten (136 s → 12 s in einer kontrollierten Simulation).
- Antriebsstufen MK 1, 4, 5, 10 und 11 geprüft: Boost-Energienutzung, Aufladen, Schild und Dash funktionieren.
- Alle 30 Level, drei Welten, DEV +9, drei Prinzessinnen, Home-Screen-Icon, Credits und bisherige Boss-Schwierigkeit bleiben erhalten.
- JavaScript-Syntax aller Spielmodule geprüft; kein echter iPhone-WebGL-Hardwaretest.
