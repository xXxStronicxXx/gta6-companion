GTA VI COMPANION · VERSION 4.0

Persönliche Fan-App für iPhone und Desktop. Enthält Story-Tagebuch, Story-Tracker, 100-%-Checkliste, manuelle Xbox-Erfolge, Warnungen, Fundorte, Datenbank, Backups und experimentelle Leonida-3D-Karte. Das frühere Spielzeit-Protokoll samt Stoppuhr ist entfernt.

AUTOMATIK 3.9
- Fortschrittsanzeigen, Bereichsstände, Story-Tagebuch und Statistiken werden automatisch aus den in der App gespeicherten Daten berechnet.
- Lokale Speicherung bei Änderungen; zusätzliche Sicherung beim Wechsel in den Hintergrund oder beim Verlassen der Seite.
- Keine doppelte Pflege: Das Story-Tagebuch wird aus den Story-Einträgen aufgebaut.
- Keine automatische Xbox-Auslesung: Die App kann Missionen, Spielzeit oder Erfolge nicht selbstständig aus dem Xbox-Spielstand erkennen. Diese Angaben müssen – soweit benötigt – einmal in der App erfasst werden.

DESIGN
- Persönliche Edition „Mein GTA VI Companion“.
- Vice-City-/Leonida-Farbschema, iPhone-Abstände und Touch-Bedienung.

KARTE
- Eigener Three.js-Renderer; Daten werden erst nach Antippen geladen.
- OpenGTAMap GeoJSON wird zur Laufzeit aus dem Internet geladen. Community-Daten sind teilweise automatisch erzeugt und ungeprüft.
- Höhenmodell-Import bleibt experimentell; Höhenwerte/Ausrichtung sind nicht als präzise zu betrachten.
- Karten-Pins werden lokal gespeichert und im Komplettbackup gesichert.
- Benötigt Internet, WebGL und Zugriff auf OpenGTAMap, GitHub Raw und jsDelivr.

INSTALLATION / TEST
1. Paket entpacken und den gesamten Inhalt einschließlich icons-Ordner in das GitHub-Repository hochladen (Ordnerstruktur beibehalten).
2. GitHub Pages über HTTPS öffnen.
3. Auf dem iPhone in Safari öffnen und „Teilen“ → „Zum Home-Bildschirm“.
4. Karte, Checklisten, Story-Tagebuch und Backup auf dem Gerät testen.

DATENSCHUTZ / SICHERUNG
- Spielstandsdaten bleiben im lokalen Browserspeicher. Bei Löschen der Website-Daten oder Browserwechsel kann der Fortschritt verloren gehen. Regelmäßig Komplettbackup exportieren.
- GitHub wird durch dieses Paket nicht verändert.

QUELLEN / LIZENZ
Kartendaten: © OpenGTAMap contributors, ODbL 1.0. Nicht offiziell von Rockstar Games.


Version 3.8 – KYREN361 Branding und Community-Vorbereitung
- Persönliches Branding KYREN361 in App-Titel und PWA-Manifest.
- Community-Bereich mit lokaler Sternebewertung und anonymen lokalen Kommentaren.
- WICHTIG: Kommentare/Bewertungen sind in dieser Version nur lokal auf dem jeweiligen Gerät gespeichert. Öffentliche Synchronisierung für alle Nutzer benötigt einen externen Backend-Dienst und dessen Einrichtung.
- Kontakt-E-Mail ist noch nicht hinterlegt und kann später ergänzt werden.


VERSION 4.0 – KORREKTUREN
- Community-Menüpunkt ist jetzt korrekt mit dem Community-Bereich verbunden.
- Leonida-Karte startet den Ladevorgang automatisch beim ersten Öffnen; der manuelle Button bleibt für einen erneuten Versuch erhalten.
- Kartenansicht wird beim Öffnen neu vermessen, damit sie auch nach dem Wechsel aus einem versteckten Tab sichtbar gerendert wird.
- iPhone-Web-App-Titel zeigt KYREN361.
- Community-Bewertungen und Kommentare bleiben lokal; ein gemeinsamer öffentlicher Server ist noch nicht eingerichtet.

KARTENHINWEIS
Die Karte benötigt eine Internetverbindung, WebGL sowie Zugriff auf jsDelivr und OpenGTAMap. Wenn die externe Datenquelle oder CORS blockiert, wird eine Fehlermeldung angezeigt; ein erfolgreicher Live-Aufbau konnte in dieser Arbeitsumgebung nicht verifiziert werden.


VERSION 4.0 – KARTENSTART-DIAGNOSE
- Der Start der 3D-Engine wird sichtbar animiert angezeigt.
- Three.js und Zusatzmodule werden kontrolliert dynamisch geladen.
- CDN-, Import- und WebGL-Startfehler werden direkt im Kartenfenster angezeigt statt die Ansicht kommentarlos leer zu lassen.
- Der Service-Worker-Cache wurde auf 4.0 erhöht, damit iPhones die neue Version abrufen.
- WICHTIG: Diese Änderung verbessert Startdiagnose und Fehleranzeige. Ein erfolgreicher Abruf der externen OpenGTAMap-Daten und ein Live-Test auf dem iPhone sind weiterhin nicht bestätigt.
