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
- Repository: `xXxStronicxXx/gta6-companion`, Branch `main`.
- GitHub Pages: https://xxxstronicxxx.github.io/gta6-companion/ . Änderungen am Repository werden über GitHub Pages veröffentlicht; eine echte Darstellungskontrolle auf dem iPhone muss separat in Safari erfolgen.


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





## Koordinatenkorrektur – Version 5.90
- Korrektur nach Prüfung der OpenGTAMap- und OpenGTAMap-DB-Quelldokumentation: Die GeoJSON-Koordinaten sind Editor-Gradwerte und entsprechen Spielmetern geteilt durch 111.320. Sie sind keine echten geografischen WGS84-Koordinaten und dürfen nicht mit einer globalen Mercator-Formel umgerechnet werden.
- Die 3D-Karte rechnet deshalb direkt mit x = lon × 111.320 und y = lat × 111.320. X wächst nach Osten, Y nach Norden; die Darstellung verwendet -Y als Three.js-Z-Achse.
- Der zuvor in Version 5.88 eingeführte globale Mercator-Ansatz wurde entfernt. Der Nebel bleibt an die tatsächliche Kartenbreite skaliert.
- Das Höhenmodell wird weiterhin über seine dokumentierte Pixel-/Meter-Georeferenzierung abgefragt. Ein visueller Abgleich von Küsten, Höhenraster und YANIS-V17-Abschnitten steht noch aus.
- Quellen: OpenGTAMap-DB README (Koordinaten: Spielmeter / 111.320), GTADB-Koordinatenbeschreibung (Spielmeter, X Ost, Y Nord), YANIS-V17 source.json (z5, 1 Pixel pro Welteinheit; Abschnittsursprünge explizit). OpenGTAMap-Daten ODbL 1.0; YANIS-V17-Vektorreferenz CC BY 4.0.


## Koordinaten- und Höhenmodellabgleich – Version 5.91
- Die Spielkoordinaten sind ein metrisches, zentriertes Kartenraster: X wächst nach Osten, Y nach Norden; (0,0) liegt in der Weltmitte. Die öffentlich dokumentierten Leonida-Ausdehnungen liegen ungefähr bei X −10.400 bis +3.200 m und Y −8.200 bis +10.400 m.
- OpenGTAMap speichert Editor-Koordinaten als Spielmeter geteilt durch 111.320. Die bestehende Umrechnung in `map3d.js` (Multiplikation mit 111.320) führt damit in dasselbe metrische Spielkoordinatensystem.
- Das Höhenmodell-Projekt `leonida_gis` dokumentiert ebenfalls das zentrierte metrische Spielkoordinatensystem sowie exakt die im Code verwendeten Rasterwerte: X0 = −13.318,10 m, Y0 = 11.265,42 m und Pixelweite 12,0165 m. Die DEM-Abtastung verwendet diese Werte und die passende invertierte Y-Richtung.
- YANIS V17 z5 nutzt ein Pixelraster mit einem Pixel pro Welteinheit und Weltursprung bei (16.384, 16.384). Für einen späteren Import gilt daher: SpielX = PixelX − 16.384 und SpielY = 16.384 − PixelY. Die acht SVG-Abschnitte bleiben bis zur Prüfung ihrer konkreten ViewBox-/Pfadkoordinaten externe Referenz und werden nicht ungeprüft importiert.
- Ergebnis: Die dokumentierten Koordinaten- und Höhenmodell-Bezüge stimmen rechnerisch mit der bestehenden Projektionslogik überein. Das ist eine Quellen-/Formelprüfung, noch kein visueller Test der Küsten- und Höhenlage im iPhone-Browser.
- Quellen: OpenGTAMap-Koordinatenbeschreibung; GTA6Help-Koordinatensystem; `wpenistone/leonida_gis` AGENTS.md (CRS und DEM-Georeferenzierung); YANIS-V17-Abschnittsübersicht und Quellenhinweise. YANIS V17 ist eine Community-Rekonstruktion, keine offizielle Rockstar-Karte.


## Entwicklungsziele der 3D-Leonida-Karte
Die Prozentwerte sind bewusst festgelegte Projekt-Meilensteine und keine Behauptung, dass die unbekannte Originalkarte bereits pixelgenau rekonstruiert ist.

### 70 % – belastbarer Kartenkern
- Einheitliches Spielkoordinatensystem für OpenGTAMap, Höhenmodell und YANIS-V17-Referenz.
- 3D-Höhenmodell, Küsten-/Wasserflächen, Straßen, Gebäude, Vegetation und getrennte Kartenebenen.
- Georeferenzierte, dokumentierte YANIS-V17-Straßenkorrekturen werden ergänzend geladen; bei Nichterreichbarkeit bleibt die OpenGTAMap-Karte nutzbar.
- Quellen, Lizenzen und nicht geprüfte Modellbereiche sind sichtbar dokumentiert.
- Grundlegende Bedienung, eigene Fundort-Pins und lokales Speichern bleiben erhalten.

### 98 % – Feinschliff und Qualitätsprüfung
- Küsten, Inseln, Brücken, Straßenverläufe, Gewässer, Städte und Höhenübergänge abschnittsweise gegen die Community-Referenzen prüfen.
- Geometriefehler, doppelte/unterbrochene Linien, falsche Höhen, Gebäudeflächen und Darstellungsartefakte bereinigen.
- iPhone/Safari: Ladezeit, Speicherbedarf, Bildrate, Touch-Steuerung, Zoom, Layer, Fehlerzustände und Wiederaufnahme nach App-Wechsel testen.
- Lesbarkeit und ruhige, hochwertige Kartengestaltung auf kleinen und großen Displays abstimmen.
- Datenquellen-Ausfälle und Versionswechsel robust abfangen; vorhandene Spielstände und Pins dürfen nicht verloren gehen.

### 99,9 % – Release-Kandidat
- Vollständige Regressionstests, Lizenz-/Quellenprüfung, Versions-/Cacheprüfung, Backup-/Wiederherstellungstest und dokumentierter Geräte-Test.
- Keine bekannten kritischen Fehler; offene Restpunkte sind klar dokumentiert und nicht als erledigt ausgegeben.
- Das letzte 0,1 % bleibt absichtlich als Wartungsreserve für Patches, Updates, neue Quellenstände und nach Veröffentlichung entdeckte Fehler offen.

## Version 5.92 – YANIS-V17-Straßenkorrekturen
- Die dokumentierten Straßenkorrekturen aus `source.json` werden ergänzend zur OpenGTAMap-Geometrie geladen.
- Die Koordinaten werden aus dem nativen YANIS-V17-Z5-Pixelraster mit Ursprung 16.384 in Spielmeter umgerechnet: X = PixelX − 16.384; Y = 16.384 − PixelY. Anschließend werden sie in die bestehende lokale 3D-Projektion überführt und auf das Geländemodell gelegt.
- Die Zahl der geladenen Korrektur-Straßenabschnitte erscheint in der Karteninfo. Ist die externe Quelle nicht erreichbar, bleibt die Basiskarte funktionsfähig.
- Quelle: YANIS-V17 Vector source/build record, CC BY 4.0; die Quelle bezeichnet die Geometrie ausdrücklich als Community-Rekonstruktion und nennt Näherungen bei kleinen Straßen, Gebäuden und verdeckten Details.
- Die Ergänzung ist kein Beleg für offizielle Spielgenauigkeit. Sichtprüfung auf dem iPhone steht noch aus.


## Version 5.93 – YANIS-Korrekturen präzisiert
- Der Import prüft jetzt vor jeder Verwendung ausdrücklich den erwarteten Quellenrahmen: YANIS V17, Zoomstufe 5, ein Quellpixel pro Welteinheit und Ursprung 16.384. Bei abweichenden Metadaten wird der Zusatzimport abgebrochen, statt möglicherweise falsch ausgerichtete Straßen einzublenden.
- Korrekturstraßen werden als eigene Segmente mit ihrer jeweiligen dokumentierten Quellbreite aufgebaut und nicht mehr zusätzlich als generische, dünne Straßenlinie doppelt gezeichnet. Die Breite wird für die stilisierte 3D-Darstellung moderat skaliert; sie ist keine bestätigte Gameplay-Straßenbreite.
- Die geladenen Korrekturabschnitte und Stützpunkte werden gezählt. Die Segmente liegen in der normalen Straßenebene und werden beim Laden des Höhenmodells auf das Gelände gelegt.
- Wichtig: Die in der Quelle genannten `erasePolygons` sind noch nicht angewendet. Daher werden bestehende OGM-Straßen nicht automatisch entfernt; mögliche Überlagerungen müssen visuell und abschnittsweise geprüft werden.
- Quellen: YANIS-V17 `source.json`, insbesondere Koordinatensystem, Quellzoom, Pixelmaßstab und Korrektur-Patches. Die V17-Karte bleibt eine Community-Rekonstruktion (CC BY 4.0), keine offizielle Rockstar-Karte.
- Prüfumfang: GitHub-Dateien und Einbaupunkte technisch erneut ausgelesen; tatsächlicher Browser-/iPhone-Render noch nicht visuell geprüft.


## Version 5.94 – Leonida-Farbwelt
- 3D-Kartenpalette auf helle subtropische Leonida-Farben umgestellt: türkisfarbene Gewässer, kräftigeres Grün, warme Sand- und Stadtflächen sowie hellere Straßen.
- Beleuchtung und Kartenhintergrund angepasst; App-Oberfläche und lokale Spielstände bleiben unverändert.
- Kartenmodul auf `map3d.js?v=73` aktualisiert; Service-Worker-Cache auf `gta6-companion-v5-94` erhöht.
- Hinweis: Dies ist ein Farb-/Darstellungsupdate. Geometrie, Küstenverlauf, Straßenpositionen und Höhenmodell werden dadurch nicht genauer. Eine echte Safari-/iPhone-Darstellungsprüfung steht noch aus.


## Version 5.95 – Meeresoberfläche vor Geländeanpassung geschützt
- Die automatisch aus dem Höhenraster erzeugte Meeresoberfläche erhält jetzt dieselbe Kennzeichnung wie explizite Meerespolygone.
- Dadurch wird sie beim späteren Auflegen der Vektorebenen auf das DEM nicht versehentlich ein zweites Mal auf die Geländehöhe verschoben. Die Wasserfläche bleibt auf ihrer vorgesehenen Meereshöhe.
- Kartenmodul auf `map3d.js?v=74` aktualisiert; Service-Worker-Cache auf `gta6-companion-v5-95` erhöht.
- Technische Codeprüfung durchgeführt; tatsächlicher Safari-/iPhone-Render muss weiterhin auf dem Gerät geprüft werden.


## Version 5.96 – Kartensteuerung für Touchgeräte
- Das Kartenmodul verwendet jetzt Three.js `MapControls` statt `OrbitControls`: Ein Finger verschiebt die Karte; zwei Finger zoomen und drehen. Damit entspricht die Grundgeste eher einer Karten-App statt einer frei rotierenden 3D-Szene.
- Touch-/Zoom-/Drehgeschwindigkeit moderat angepasst; bestehende Kameraansicht, Ebenen und gespeicherte Fundort-Pins bleiben unverändert.
- Kartenmodul auf `map3d.js?v=75` aktualisiert; Service-Worker-Cache auf `gta6-companion-v5-96` erhöht.
- Die Änderung korrigiert nur die Bedienung. Die Geometrie und der visuelle Abstand zum Konzeptbild sind weiterhin offen; iPhone-Safari-Test steht aus.


## Version 5.97 – Straßenbreiten in Spielmetern korrigiert
- Ursache der überbreiten Straßen erkannt: Die Vektorkoordinaten sind bereits metrische Spielkoordinaten, die Straßenbreiten wurden zusätzlich mit dem Darstellungsmaßstab der Gesamtkarte multipliziert.
- OGM-Straßenbreiten werden jetzt direkt in Spielmetern aufgebaut und nach Straßenklasse abgestuft. Auch die YANIS-Ergänzungen verwenden eine metrische Breitenumrechnung ohne den zusätzlichen Kartenmaßstab.
- Straßen, Bahnlinien, Wasserwege und Küstenlinien werden nicht mehr pauschal mit dem Maßstab der Gesamtkarte vergrößert. Die Geländedaten, Pins und gespeicherten Spielstände bleiben unverändert.
- Kartenmodul auf `map3d.js?v=76` aktualisiert; Service-Worker-Cache auf `gta6-companion-v5-97` erhöht.
- Technische Codeänderung veröffentlicht; ein echter Safari-/iPhone-Render muss noch geprüft werden. Die Karte bleibt eine Community-Rekonstruktion, keine offizielle Rockstar-Geodatenkarte.


## Version 5.98 – Georeferenziertes Ingame-Luftbild
- Die bislang deaktivierte Raster-Textur wird jetzt aus dem dokumentierten Ingame-Luftbild der Leonida-GIS-Quelle geladen (2.590 × 3.240 Pixel, 5,6362 m/Pixel).
- Die Weltdatei-Georeferenzierung wurde übernommen: Pixelgröße 5,63621607 m; Rasterkanten X = −10.721,65 bis +3.876,15 m und Y = −8.557,13 bis +9.704,21 m. Die Textur wird auf das vorhandene 16-Bit-Höhenmodell gelegt, nicht als flache Karte dargestellt.
- Das Textur-Mesh nutzt ein dichteres 240 × 300 Raster zur Gelände-Anpassung. Straßen, Vektorobjekte und persönliche Fundort-Pins bleiben getrennte Ebenen.
- Bei nicht erreichbarer Bildquelle bleibt die bisherige Vektor-/DEM-Karte als Rückfall aktiv. Es werden keine Spielstände oder Pins verändert.
- Kartenmodul auf `map3d.js?v=77` aktualisiert; Service-Worker-Cache auf `gta6-companion-v5-98` erhöht.
- Die Datenquelle bezeichnet das Bild als Ingame-Satelliten-/Luftbild-Basemap. iPhone-Safari-Darstellung, Texturdetails und mögliche im Raster enthaltene Beschriftungen müssen noch visuell geprüft werden.
