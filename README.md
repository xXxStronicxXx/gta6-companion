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
- Quellenbasis laut OpenGTAMap: ursprüngliche Vektorisierung der GTADB-Kartenkacheln (GTA VI Map Tiles, CC BY 4.0); Ortsnamen/POIs aus GTADB-Landmark-Daten (CC BY 4.0); weitere Relief-, Konturlinien-, Meerestiefen- und Landcover-Quellen umfassen das GTADB-Höhenraster und Yanis Community Map V18. Die OpenGTAMap-Datenbank selbst steht unter ODbL 1.0.
- OpenGTAMap kennzeichnet noch nicht manuell geprüfte, modellgenerierte Elemente mit `ogm:review=model`. Die Kartenansicht berechnet deren Anteil dynamisch aus dem geladenen Datensatz. Diese Kennzeichnung ist ein Qualitätsindikator, keine Bestätigung der Spielgenauigkeit.
- Höhenmodell: separates Community-Datenset; Genauigkeit und Lizenz sind unabhängig von der Vektorkarte zu bewerten.


## Kartenreferenz – Version 5.83
- Die Kartenansicht enthält einen direkten Link zur offiziellen Leonida-Referenz auf der Rockstar-Medienseite.
- Rockstar-Kartenkunst wird nicht in dieses Repository kopiert oder als eigene Kartendatei verteilt.
- Die interaktive 3D-Karte bleibt eine Fan-Rekonstruktion auf Basis von OpenGTAMap-Geodaten (ODbL 1.0), mit den dort dokumentierten GTADB- und Yanis-V18-Quellen. Ein separates Höhenmodell ergänzt das Relief. Modellgenerierte Bereiche und Höhen bleiben Näherungen.
- Quellenhinweis: OpenGTAMap contributors (ODbL 1.0); GTADB-Kartenkacheln und Landmark-Daten (CC BY 4.0); Yanis GTA VI Community Map V18 als dokumentierte Teilquelle.
- Die Rockstar-Referenz ist unter https://www.rockstargames.com/VI/media erreichbar.


## Zusätzliche Vektor-Referenz – acht Kartenabschnitte
- Externe Prüfansicht: https://www.gta6database.com/images/map-vector/v2/review.html
- Quelldokumentation: https://www.gta6database.com/images/map-vector/v2/source.json
- Die Prüfansicht beschreibt acht zusammenhängende SVG-Abschnitte der YANIS-V17-Rekonstruktion. Die Quelldokumentation nennt 1.123.693 Vektor-Eckpunkte, 8.570 Straßenkanten und CC BY 4.0.
- Die Quelle weist selbst auf Näherungen hin: Text/Symbole können Geometrie verdecken; Gebäude und kleine Straßen sind teilweise approximiert; kleine Inseln können fehlen.
- Diese SVG-Referenz ist derzeit nur ein externer Vergleich. Sie wurde noch nicht in die 3D-Karte importiert, weil ihr natives Koordinatensystem erst exakt auf die Projektion und das Höhenmodell der bestehenden Karte abgebildet und visuell geprüft werden muss.


## Kartenprojektion – Version 5.88
- Die 3D-Karte wandelt die von OpenGTAMap gelieferten Grad-Koordinaten mit der dokumentierten Leonida-Weltabbildung in native Spielkoordinaten (Meter) um: X nach Osten, Y nach Norden; die Three.js-Z-Achse zeigt nach Süden.
- Die Abbildung folgt dem öffentlichen GTADB/Leonida-Schema: Spielkoordinaten werden zunächst in das 32.768-m-Weltraster und dessen Web-Mercator-artige Kartenkoordinaten überführt. Die inverse Berechnung wird für die 3D-Karte verwendet.
- Gelände, Gebäudehöhen und Vektoren arbeiten dadurch in derselben metrischen Welt. Darstellungsgrößen (Straßenbreiten, Labels und Sichtweiten) werden an die neue Weltgröße angepasst.
- Die achtteilige YANIS-V17-SVG bleibt weiterhin eine externe Referenz und wird nicht ungeprüft überlagert. Ein direkter visueller Abgleich auf dem iPhone steht noch aus.
- Referenzschema: GTA6Help/GTADB-Koordinatenbeschreibung und OpenGTAMap-Dokumentation. YANIS-V17-Vektorrekonstruktion: CC BY 4.0; OpenGTAMap-Daten: ODbL 1.0.


## Darstellung der großen Leonida-Welt – Version 5.89
- Nebel-Nah- und Fernbereich werden anhand der tatsächlichen Weltgröße skaliert. Damit bleibt die komplette Karte bei der nativen Spielkoordinatengröße sichtbar, statt durch die alten 1.200-Einheiten-Einstellungen frühzeitig ausgeblendet zu werden.
- Die Koordinatenumrechnung wurde gegen die dokumentierte GTADB-Formel geprüft: Weltursprung in der Mitte, X nach Osten, Y nach Norden; Zoomstufe 5 entspricht einem Meter pro Pixel.
- Die YANIS-V17-Vektordaten sind laut source.json in nativen z5-Pixelkoordinaten mit abschnittsbezogenen Ursprüngen dokumentiert. Die SVG-Dateien sind in diesem Schritt weiterhin nicht eingebettet; der Abgleich der acht Abschnittsursprünge und ihrer Pfade steht noch aus.
