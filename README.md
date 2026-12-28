# GTA VI Companion 3.2

Eigenständiger, mobiloptimierter Fan-Tracker für Story, automatisch erzeugtes Story-Tagebuch, Spielzeiten, 100-%-Fortschritt, Xbox-Erfolge, Warnungen, Fundorte und frei definierbare Inhalte.

## Automatisches Story-Tagebuch
Das Tagebuch liest die Missionseinträge aus dem Story-Protokoll. Abgeschlossene Missionen, die aktuelle Mission und Prüfhinweise werden ohne separaten Tagebucheintrag dargestellt. Missionsnotizen erscheinen als Zusatzinformation. Es werden keine unbekannten Story-Ereignisse oder nächsten Missionsnamen erfunden. Die Xbox-Spielstände werden nicht direkt ausgelesen; eine Mission muss im Story-Bereich einmal erfasst bzw. aktualisiert werden.

## Lokal verwenden
`index.html` in einem aktuellen Browser öffnen. Daten werden lokal gespeichert. Regelmäßig im Bereich „Spielstand & Sicherung“ ein Komplettbackup exportieren.

## Als GitHub-Pages-Seite veröffentlichen
1. Inhalt dieses Pakets in ein eigenes GitHub-Repository hochladen.
2. In den Repository-Einstellungen unter **Pages** die Veröffentlichung aus dem gewünschten Branch und Ordner aktivieren.
3. Die Pages-Adresse in Safari auf dem iPhone öffnen und über **Teilen → Zum Home-Bildschirm** hinzufügen.

## Erweiterungen
Der Bereich „Eigene Inhalte“ ist ein generischer Tracker für zusätzliche Kategorien und Einträge. Neue programmierte Module können später über `window.GTACompanion.registerModule({id, title, render})` registriert werden. Bestehende Datenbereiche bleiben getrennt.

## Hinweise
- Kein offizieller Rockstar-/Xbox-Dienst und kein automatischer Xbox-Spielstand- oder Erfolgsabgleich.
- Die externe Leonida-Karte benötigt Internet und ist nicht im Offline-App-Shell-Cache enthalten.
- Browserdaten können verloren gehen. Backups regelmäßig exportieren.
- Beim Backup-Import werden vorhandene App-Daten ersetzt; die App fragt vorher nach und prüft das Dateiformat.
- GitHub wurde nicht verändert oder veröffentlicht.


## Neu in Version 3.2
- Automatische Story-Zusammenfassung aus abgeschlossenen Missionen und deinen Notizen.
- „Zuletzt gespielt“ aus dem Spielzeit-Protokoll.
- Anzeige der aktuellen Mission als nächster Story-Schritt.
- Charakterfilter für Jason, Lucia und gemeinsame Missionen.
- Spoiler-Schutz blendet Details nicht abgeschlossener Missionen aus.
- 100-%-Assistent mit Gesamtfortschritt und den nächsten fünf offenen Anforderungen.
- Chronologischer Zeitstrahl aus Missionen und protokollierten Spielsitzungen.
- Alte Missionsdaten werden beim Laden/Import kompatibel ergänzt.


## Version 3.2 – Leonida-Datenbank und Teststand
- Fahrzeug-Garage, Immobilien-Verzeichnis, Fundort-Sammlung, Charakter-Übersicht, Waffen-Katalog, Tier-Enzyklopädie, Aktivitäten-Tracker, Ausflugsbuch und persönliche Chronik als eigene Datenbankmodule.
- Einträge erstellen, bearbeiten, löschen, suchen und nach Modul/Status filtern.
- Statistik-Zentrale berechnet Missionen, Charakterverlauf, Spielzeit, Xbox-Erfolge, Gamerscore, 100-%-Checkliste und Datenbankfortschritt aus den vorhandenen Companion-Daten.
- Datenbankeinträge sind Teil des zentralen Fortschrittsobjekts und damit im Komplettbackup enthalten; CSV-Export berücksichtigt sie ebenfalls.
- Keine automatische Xbox-Auslesung; alle persönlichen Einträge bleiben manuell kontrollierbar.

## Test- und Prüfumfang
- JavaScript-Syntax aller eingebetteten Skripte und des Service Workers geprüft.
- HTML-IDs auf Duplikate sowie Navigation auf fehlende Zielbereiche geprüft.
- Manifest-JSON, ZIP-Integrität und PWA-Icon-Abmessungen geprüft.
- Browser-Interaktion in der Erstellungsumgebung war wegen einer lokalen Browserzugriffssperre nicht ausführbar; deshalb bitte den ersten echten Bedienungstest im Safari auf dem iPhone durchführen.

## Kartendaten und Quellen
- Leonida-Vektordaten: © OpenGTAMap contributors, Open Database License 1.0 (ODbL). Abgeleitete Datenbanken müssen unter derselben Lizenz geteilt werden.
- Quellenbasis von OpenGTAMap: Vektorisierung der offiziellen Leonida-Karte, veröffentlicht über GTADB.ORG; GTA VI Map Tiles (CC BY 4.0) – Yanis und GTA VI Mapping Community, gtadb.org und alle Mitwirkenden. Die OpenGTAMap-Datenbank steht zusätzlich unter ODbL 1.0.
- Höhenmodell: separates Community-Datenset; Genauigkeit und Lizenz sind unabhängig von der Vektorkarte zu bewerten.


## Kartenreferenz – Version 5.83
- Die Kartenansicht enthält einen direkten Link zur offiziellen Leonida-Referenz auf der Rockstar-Medienseite.
- Rockstar-Kartenkunst wird nicht in dieses Repository kopiert oder als eigene Kartendatei verteilt.
- Die interaktive 3D-Karte bleibt eine Fan-Rekonstruktion auf Basis von OpenGTAMap-Geodaten (ODbL 1.0). Deren dokumentierte Kartenbasis ist die Vektorisierung der Yanis-/GTADB-Leonida-Karte (CC BY 4.0). Ein separates Höhenmodell ergänzt das Relief. Modellgenerierte Bereiche und Höhen bleiben Näherungen.
- Quellenhinweis zur Community-Kartenbasis: YANIS V17 · gtadb.org und alle Mitwirkenden (CC BY 4.0). OpenGTAMap contributors (ODbL 1.0).
- Die Rockstar-Referenz ist unter https://www.rockstargames.com/VI/media erreichbar.
