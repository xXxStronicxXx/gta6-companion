GTA VI COMPANION · VERSION 3.5

Fan-Projekt für iPhone und Desktop. Enthält Story-Protokoll, Story-Tagebuch, Spielzeit, 100-%-Tracker, manuelle Xbox-Erfolge, Warnungen, Fundorte, Datenbank, Backups und experimentelle eigene Leonida-3D-Karte.

DESIGN 3.5
- Neues Vice-City-/Leonida-Farbschema: dunkles Nachtblau, Neon-Türkis, Pink und Sunset-Orange.
- Überarbeitete Kopfzeile, Navigation, Karten, Eingabefelder und Fortschrittsanzeigen.
- Safe-Area-Abstände und kompaktere Bedienelemente für iPhone.
- Keine offiziellen Rockstar-Logos, Screenshots oder geschützten Grafiken eingebaut.

KARTENSTATUS
- Eigener Three.js-Renderer; Kartendaten werden erst nach Antippen geladen.
- OpenGTAMap GeoJSON wird zur Laufzeit aus dem Internet geladen. Community-Daten sind teilweise automatisch erzeugt und ungeprüft.
- Höhenmodell-Import ist experimentell. Die aktuelle Verarbeitung über Canvas reduziert die 16-Bit-Information auf 8 Bit; Höhenwerte und Ausrichtung sind daher noch nicht als präzise zu betrachten.
- Karten-Pins werden lokal unter gta6-map3d-pins gespeichert und sind im Komplettbackup enthalten.
- Für die 3D-Karte sind Internetzugriff, WebGL und Zugriff auf jsDelivr, OpenGTAMap und GitHub Raw erforderlich.

TESTEN
1. Paket entpacken und über einen HTTPS-Webserver oder GitHub Pages bereitstellen. Für die PWA-/Service-Worker-Funktion reicht das Öffnen per file:// nicht.
2. Auf dem iPhone in Safari öffnen.
3. Übersicht, Story, Spielzeiten, 100-%-Tracker, Xbox-Erfolge, Fundorte und Backup testen.
4. In der Leonida-Karte zuerst „Kartendaten laden“ antippen. Erst danach optional „3D-Gelände laden“.
5. Einen Pin setzen, Seite neu laden und prüfen, ob er wieder erscheint. Komplettbackup exportieren und in einer Testkopie wieder importieren.

WICHTIG
- Keine Xbox-Live-Anbindung; Erfolge und Spielzeiten werden manuell gepflegt.
- Daten werden lokal im Browser gespeichert. Vor Tests mit echten Daten zuerst ein Komplettbackup exportieren.
- Der echte Abruf der externen Kartendaten und die iPhone-Leistung müssen auf dem Zielgerät geprüft werden; dieses Paket behauptet keine erfolgreiche Live-Verbindung.
- Quellen: © OpenGTAMap contributors, ODbL 1.0; Höhenmodell aus dem Leonida-GIS-Projekt. Nicht offiziell von Rockstar Games.
- GitHub wurde durch diese Erstellung nicht verändert.
