# Gamer Place — Foundation

Die neue, modulare Grundlage für Gamer Place. Der bisherige Projektinhalt im Repository-Root bleibt unangetastet.

## Aktueller Entwicklungsstand — v0.35.1

- Die Supabase-Datenbank für Gamer Place ist eingerichtet. Die Migrationen für `player_profiles`, `user_games`, `game_progress`, `game_history`, `xp_ledger` und `coin_ledger` wurden auf das Projekt angewendet.
- Row Level Security ist auf allen sechs Tabellen aktiviert. Richtlinien begrenzen persönliche Datensätze auf den jeweiligen angemeldeten Nutzer; XP- und Coin-Ledger sind für Browser-Clients nur lesbar.
- Die Supabase-Projekt-URL und der öffentliche Publishable Key sind in `src/core/auth-config.js` hinterlegt. Es wird kein Service-Role-Schlüssel im Browser verwendet.
- Die Auth-Oberfläche unterstützt im Code Anmeldung, Registrierung, Passwort-Reset, E-Mail-Bestätigung und Abmeldung. Der echte Anmeldeablauf ist noch nicht mit der veröffentlichten GitHub-Pages-Adresse verifiziert; erlaubte Redirect-URLs und E-Mail-Flows müssen geprüft werden.
- Lokale Profile, Spiele, Fortschritte, Chronik und Smart-Sync-Metadaten bleiben weiterhin im Browser gespeichert. Es gibt noch keine Cloud-Synchronisierung und keine automatische Übertragung in die neuen Tabellen.
- Ein reines Mapping-Modul unter `src/core/cloud-mapping.js` erstellt eine nicht-schreibende Vorschau für Profile, Spiele, Ziele, Erfolge und Chronik. Es benötigt eine stabile lokale Spiel-ID-zu-UUID-Zuordnung und führt keinerlei Netzwerkaufrufe aus.\n- Das Mapping ist durch automatisierte Tests abgesichert. Es gibt weiterhin keinen Sync-Client, keine automatische UUID-Zuordnung und keine Cloud-Schreibvorgänge.\n- Vor einer Synchronisierung fehlen weiterhin ein dauerhaftes ID-Mapping, ein vollständiger Backup-/Wiederherstellungsablauf, Konfliktregeln und eine sichere Zusammenführung.
- Konto löschen bleibt in der Oberfläche deaktiviert. Die Edge Function unter `supabase/functions/delete-account/index.ts` ist nur ein Entwurf und nicht deployed.
- `PRIVACY_DRAFT.md` ist ein Vorab-Entwurf und muss vor einer öffentlichen Freigabe an die tatsächliche Konfiguration angepasst und rechtlich geprüft werden.



- Neuer Assistent als schwebendes Chatfenster mit Schnellfragen zu Rang, Spielebibliothek und Gaming-History.
- Lokale Vorschau liest ausschließlich ausgewählte, bereinigte Profildaten, Rangwerte, Spielnamen/-status und die letzten fünf Chronik-Einträge.
- Keine Übertragung, keine schreibenden Aktionen und keine echte KI-API-Anbindung. Die Backend-Verbindung bleibt ein späterer, geschützter Schritt.

- Die 70 Level zeigen jetzt zusätzlich den jeweiligen Rangabschnitt (Rekrut bis Kommandant); das aktuelle Level ist semantisch markiert und erhält einen erklärenden Tooltip.
- Aktuelles Rangabzeichen und Rangtitel werden auch in der großen Rangübersicht, im Profilchip und in der rechten Spielerleiste live angezeigt.
- Prestige-Schaltfläche zeigt die konkrete nächste Prestige-Stufe.

- Rangsystem auf den klassischen MW2-Rahmen umgestellt: Level 1–70 und 10 Prestige-Stufen.
- Neue Rangübersicht zeigt alle 70 Level und die zehn Prestige-Stufen. Prestige setzt das Level zurück; Gesamt-XP bleiben erhalten.

- Smart Sync nimmt Screenshots und Clips lokal als Batch auf und erkennt lesbaren Text auf Kartenbildern mit OCR.
- Erkannte Beschriftungen müssen manuell geprüft werden. Eine geprüfte Beschriftung kann als Vorschlag für den nächsten Karten-Pin dienen.
- Pins werden nur an der vom Nutzer angetippten Position gespeichert; OCR bestätigt keine Symbole, Sammelobjekte oder Spielfortschritte.
- Kein Upload, keine Xbox-Live-Verbindung und keine automatische Fortschrittsübernahme.

## Version 0.29.0

- Die Spielauswahl im Karten-Abgleich wird beim erneuten Öffnen und beim Zurückkehren zur App aktualisiert. Neu hinzugefügte Spiele erscheinen dadurch ohne erneutes Laden des Kartenbilds.
- Die bestehende Spielzuordnung und bereits gesetzte Pins bleiben erhalten.

## Version 0.28.0

- Vor dem Setzen von Karten-Pins kann ein Spiel aus der lokalen Bibliothek ausgewählt werden.
- Neue Pins speichern die optionale Spielzuordnung und zeigen den Spielnamen in der lokalen Pin-Liste.
- Bestehende Pins bleiben kompatibel; nicht zugeordnete Pins behalten ihre bisherige Darstellung.

## Version 0.27.0

- OCR-Beschriftungen können nach eigener Prüfung in das Pin-Namensfeld übernommen werden; beim Antippen der Kartenstelle wird der Text als editierbarer Vorschlag angezeigt.
- Nach erfolgreichem Speichern wird das Vorschlagsfeld geleert. Pins bleiben lokal und manuell gesetzt.

## Version 0.26.0

- Smart Sync kann den Text eines importierten Karten-Screenshots optional im Browser mit Tesseract.js 7 (Apache-2.0) auf Englisch und Deutsch auslesen.
- OCR startet nur nach aktivem Klick; beim ersten Start werden Engine und Sprachdaten für Englisch und Deutsch von jsDelivr geladen.
- Die erkannte Beschriftung wird nur angezeigt und muss manuell geprüft werden. Keine automatische Fundort- oder Fortschrittsbestätigung.
- Sichtbarer Bereich „Bildquellen & Rechte“ und Rechte-/Attributionsrichtlinie für Game-Artworks ergänzt.
- IGDB-Partnerschaft ist noch nicht beantragt; Publisher-Rechte bleiben separat zu prüfen.

## Version 0.25.0

- Smart Sync bietet eine kamerafreundliche Foto-/Screenshot-Auswahl für Spielkarten.
- Kartenbilder können im Abgleichbereich geöffnet und mit antippbaren, nummerierten privaten Fundort-Pins versehen werden.
- Pins werden lokal pro Bild gespeichert und können einzeln entfernt werden.
- Noch keine automatische OCR, Objekterkennung, Xbox-Live-Verbindung oder automatische Fortschrittsübernahme.

## Version 0.25.0

- Smart Sync bietet eine direkte Rückkamera-Aufnahme auf unterstützten iPhones und eine Auswahl vorhandener Screenshots.
- Kartenbilder können im Abgleichbereich geöffnet und mit antippbaren, nummerierten privaten Fundort-Pins versehen werden.
- Pins werden lokal pro Bild gespeichert und können einzeln entfernt werden.
- Noch keine automatische OCR, Objekterkennung, Xbox-Live-Verbindung oder automatische Fortschrittsübernahme.

## Version 0.24.0

- Spielkarten erhalten je nach erkanntem Spielgenre passende, eigens erstellte Bildwelten (Urban/Action, Racing und Fantasy/Open World).
- Artwork wird lokal aus dem App-Paket geladen und funktioniert auch offline.
- Keine fremden Coverbilder oder Markenlogos eingebettet; offizielle Cover-Integration bleibt ein eigener späterer Schritt mit geprüften Bildquellen.

## Version 0.23.1

- Rangabzeichen verändern ihre Form und Darstellung passend zu den erreichten Rangstufen und Prestige.
- Rangstufen bleiben lokal und sind weiterhin keine serverseitig verifizierten Rewards.

## Version 0.23.0

- Originale Gamer-Place-Weltgrafik als SVG-Asset in Hero-Bereich und Spielkarten integriert
- Rangabzeichen und XP-Leisten erhalten eine eigenständige, militärisch inspirierte MW2-Anmutung
- Bei einem tatsächlichen Levelaufstieg wird optional ein eigens synthetisierter kurzer Rangaufstiegs-Sound abgespielt
- Der Rangaufstiegston lässt sich über die vorhandene Sound-Einstellung abschalten; keine fremden Spiel-Audioassets

## Version 0.22.0

- Dashboard visuell verdichtet: atmosphärischere Hero-Fläche, stärkere Spielkarten, tiefere Kartenebenen und klarere Akzentdetails
- Statistik- und Aktivitätskarten erhalten mehr visuelle Präsenz, ohne Demo-Werte zu erfinden
- Mobile Navigation auf fünf klare Ziele reduziert: Home, Games, Sync, History und Setup
- Mobile Abstände, Kartenhöhen und Touch-Flächen überarbeitet
- Farbwelt bleibt Graphit/Anthrazit mit zurückhaltendem Khaki; keine Neon- oder Fremd-Illustrationen

## Version 0.19.0

- Smart Sync: einzelne vorgemerkte Dateien können gezielt aus dem Batch entfernt werden
- Gesamter Batch kann mit einer Aktion geleert werden
- Batch-Zähler und Dateiliste werden nach jeder Änderung neu aufgebaut
- Automatisierte Tests für gezieltes Entfernen und vollständiges Leeren ergänzt
- Die Dateien werden weiterhin nur als Metadaten vorgemerkt; keine OCR oder Uploads

## Version 0.20.0

- Smart-Sync-Batches bleiben nach einem Neuladen im lokalen Browser erhalten
- Gespeichert werden ausschließlich Dateimetadaten und Prüfstatus, niemals die ausgewählten Bild-/Videodateien
- Wiederherstellung validiert Dateityp, Größe, Status und Metadaten; ungültige Einträge werden verworfen
- Smart-Sync-Metadaten sind Bestandteil des lokalen JSON-Backups und werden beim Wiederherstellen wieder in die Importliste geladen
- Batch-Metadaten bleiben lokal und werden nicht zwischen Geräten synchronisiert

## Version 0.21.0

- Smart Sync erzeugt auch nach dem Entfernen einzelner Einträge weiterhin eindeutige Element-IDs
- Regressionstest deckt das Entfernen und anschließende Hinzufügen in einem Batch ab

## Version 0.17.0

- Integrierter lokaler Spielkatalog mit Suche nach bekannten Titeln und passenden Plattformvorschlägen
- Eigene Spiele können weiterhin frei eingetragen werden; der Katalog ist eine Hilfe und keine Einschränkung
- Katalogsuche und exakte Titelauflösung sind als separates Kernmodul getestet

## Version 0.16.0

- Lokales XP-Rangsystem mit 55 Levels und MW2-inspiriertem Prestige-Fortschritt
- 25 XP für bestätigte Spielziele und 100 XP für manuell bestätigte Erfolge
- XP-Vergabe wird über eindeutige Ereignisschlüssel gegen doppelte Belohnungen geschützt
- Prestige kann ab Level 55 nach Bestätigung aktiviert werden; Level startet neu, Prestige und Gesamt-XP bleiben erhalten
- Rangkarte und rechte XP-Leiste zeigen Level, Titel, aktuellen Fortschritt und Prestige
- Rangsystem ist derzeit lokal und nicht serverseitig manipulationssicher; Online-Rewards werden erst mit sicherem Backend freigegeben

## Profil v0.15.0

- Spielerprofil erweitert: eigenes Profilbild (JPG/PNG/WebP bis 500 KB), sechs Avatar-Stile und vier abgestimmte Profilhintergründe
- Profilbild und Hintergrund werden lokal gespeichert und in Profilvorschau, Kopfzeile und Spielerleiste angezeigt
- Bildtyp und Größe werden geprüft; ungültige Bilddaten werden abgewiesen
- Keine öffentliche Profilfreigabe oder Cloud-Synchronisierung: Profil bleibt lokal in diesem Browser


- Backup-Wiederherstellung aus einer JSON-Datei mit Prüfung von Produktkennung, Version und Datenformat
- Vor dem Ersetzen lokaler Daten wird ein Sicherheits-Backup heruntergeladen; bei Speicherfehlern wird eine Rücksetzung versucht
- Lokales Backup enthält jetzt auch die persönlichen Einstellungen
- Einstellungsbereich mit drei lokal gespeicherten Farbschemata, reduzierter Bewegung und optionalen Oberflächen-Tönen
- Profilbearbeitung und lokale Backup-Erstellung direkt aus den Einstellungen
- Privatsphäre-Voreinstellung für das künftige Community-Profil; derzeit ohne öffentliche Profile
- Support-Bereich zeigt die letzten fünf lokal gespeicherten Meldungen mit Typ, Zeitpunkt, lokaler ID und Status
- Meldungen erhalten eine eindeutige lokale Kennung; Übersicht aktualisiert sich direkt nach dem Speichern
- Integrierter Support-Bereich mit FAQ zu lokaler Speicherung, Backups, Xbox-Synchronisierung und Browserdaten
- Direkte Verknüpfungen zu lokalem Feedbackformular, Diagnosewerkzeug und Backup-Export
- Support-Status klar gekennzeichnet: noch kein Server-Posteingang oder Ticket-System; Meldungen bleiben lokal

- Lokales Backup als JSON-Datei: exportiert Spiele, Profil, Gaming-History, Feedback-Meldungen und Tutorial-Status aus diesem Browser; keine Cloud-Übertragung.

- Spielerprofil bietet sechs dezente Avatar-Varianten; Auswahl wird lokal gespeichert und in Profilchip sowie Seitenleiste angezeigt
- Wochenaktivität wird aus echten lokalen Chronik-Einträgen berechnet; leere Tage bleiben ohne erfundene Aktivität
- Dashboard zeigt die Zahl der manuell freigeschalteten Erfolge statt eines nicht vorhandenen Coins-Guthabens
- Dashboard-Kacheln für zuletzt hinzugefügte Spiele werden aus der lokalen Bibliothek befüllt und öffnen direkt den passenden Game Hub
- Rechte Aktivitätsleiste zeigt die letzten lokal protokollierten Aktionen
- Dashboard-Layout an die bestätigte Referenz angepasst: kompakte dunkle Karten, reduzierte warme Akzentfarbe und rechte Spieler-/Aktivitätsleiste auf großen Bildschirmen
- Responsive Darstellung für Smartphone, Tablet und Desktop überarbeitet
- Daten in der rechten Profilübersicht bleiben als Demo-/Platzhalter gekennzeichnet

- Eigenes Gamer-Place-App-Symbol als skalierbares SVG für PWA, Browser und Desktop-Verknüpfungen
- Animierter Startbildschirm beim App-Start mit Berücksichtigung der Systemeinstellung für reduzierte Bewegung
- PWA-Manifest mit App-Name, Start-URL, Standalone-Modus und Icon
- Responsive App-Oberfläche für Desktop und Mobilgeräte
- Gamer Place Branding, Desktop-Sidebar und mobile Navigation
- Spielerübersicht mit ausdrücklich als Demo gekennzeichneten Werten
- Einführungs-Tutorial beim ersten Start, jederzeit erneut aufrufbar
- Lokales Demo-Spielerprofil mit Spielername und Bio
- Sichtbare Gaming-History mit Filterung nach Aktivität, Quelle und Suchbegriff; protokolliert neue Spiele, Statusänderungen, erledigte Ziele und manuell bestätigte Erfolge
- Persönliche lokale Spielebibliothek mit Plattformauswahl
- Game Hub pro Bibliothekseintrag mit Status, eigenen Notizen, individuellen Spielzielen und manuell gepflegten Erfolgen
- Spielziele abhaken und den persönlichen Ziel-Fortschritt pro Spiel sehen
- Erfolge manuell mit Gamerscore eintragen, abhaken, gezielt entfernen und Freischaltungsfortschritt sehen
- Feedback- und Fehlerformular mit Kategorie, Beschreibung, App-Version und Geräteinformationen
- Developer Assistant mit technischer Diagnoseübersicht und JSON-Export
- Automatische Selbsttests für wichtige Oberflächenelemente, lokalen Speicher sowie Profil- und Bibliotheksdaten
- Sichtbare Systemprüfungen mit Status und verständlicher Fehlerbeschreibung
- Erfassung von JavaScript-Fehlern und unbehandelten Promise-Fehlern während der Sitzung
- Diagnosebericht enthält App-Version, Geräte-/Bildschirmdaten, Online-Status, Modulstatus und lokale Speicher-Metadaten (Schlüsselname und Zeichenanzahl, keine Speicherwerte)
- Sichtbare App-Meldungen für erfolgreiche Aktionen und Fehler
- Service-Worker-Grundlage mit Cache für App-Shell und Offline-Fallback
- Reduzierte Bewegung bei entsprechender Systemeinstellung
- Zentrales Eingabe- und Speicher-Kernmodul mit automatisierten Tests
- Profilmodell aus der UI-Orchestrierung ausgelagert und separat getestet
- Diagnoseprüfungen greifen auch bei gesperrtem lokalem Speicher über den sicheren Speicheradapter zu

## Struktur

- `index.html` — App-Einstieg und Oberfläche
- `styles/app.css` — Designsystem und responsive Layout
- `src/app.js` — App-Start und UI-Orchestrierung
- `src/core/storage.js` — zentraler Adapter für lokalen JSON-/Textspeicher
- `src/core/validation.js` — gemeinsame Validierung für Spielerprofile und Spieleinträge
- `src/core/library.js` — reine Funktionen zum Hinzufügen, Entfernen, Aktualisieren, Suchen und Erkennen doppelter Spiele
- `src/core/profile.js` — einheitliche Profil-Erstellung mit Validierung und Zeitstempel
- `src/core/history.js` — lokale Chronik-Ereignisse, Deduplizierung und Filter
- `src/core/catalog.js` — lokaler Spielkatalog mit Suche und Plattformmetadaten
- `src/core/smart-sync.js` — validierte Smart-Sync-Batchaufnahme und Review-Status
- `tests/core.test.js` — automatisierte Tests der Kernmodule
- `package.json` — Testbefehl auf Basis von Node.js
- `database/` — SQL-Entwürfe und angewendete, versionierte Migrationen
- `manifest.webmanifest` — PWA-Metadaten und Installationssymbol
- `assets/gamer-place-icon.svg` — skalierbares App- und Browser-Symbol
- `ARCHITECTURE.md` — technische Gesamtarchitektur

## Version 0.5.1

- Fehler in der Zielanzeige behoben: Zielzeilen enthalten ausschließlich Zielaktionen und lösen keine Erfolgsvariablen mehr aus.
- Erfolgslisten-Löschaktion ist ausschließlich in der Erfolgsanzeige verdrahtet.
- Checkbox-Aktionen lesen jeweils den aktuell gespeicherten Spielstand, damit mehrere Änderungen nicht auf veralteten Listen basieren.

## Version 0.5.0

- Manuell eingetragene Erfolge lassen sich einzeln und nach Sicherheitsabfrage entfernen.

## Version 0.4.0

- Game Hub um manuelle Erfolgslisten mit Gamerscore ergänzt.
- Erfolge können eingetragen und als freigeschaltet markiert werden; Gesamt- und freigeschalteter Gamerscore werden berechnet.
- Keine Xbox-Synchronisierung: Einträge und Status sind manuell und lokal.
- Kernfunktionen für Erfolgslisten und Gamerscore-Berechnung mit Tests abgesichert.

## Version 0.3.0

- Game Hub um persönliche Ziellisten erweitert: Ziele hinzufügen, abhaken und Fortschritt sehen.
- Ziele werden pro Spiel lokal gespeichert; doppelte und leere Ziele werden abgewiesen.
- Kernfunktionen für Ziellisten und Fortschrittsberechnung mit automatisierten Tests abgesichert.

## Version 0.2.1

- Profil-Erstellung in ein eigenes Kernmodul ausgelagert.
- Profilvalidierung, Normalisierung und Zeitstempel werden zentral verarbeitet und getestet.
- Die Suche in der Kopfzeile filtert die persönliche Spielebibliothek live nach Name, Plattform, Status und eigenen Notizen.
- Suchtrefferzahl bleibt von der tatsächlichen Anzahl der Bibliothekseinträge getrennt.
- Diagnose- und Tutorial-Zugriffe auf den lokalen Speicher gegen blockierten Speicher abgesichert.
- App-Shell-Cache und Modulübersicht aktualisiert.

## Version 0.1.7

- Automatisierte Tests für Profil- und Spieleingabevalidierung ergänzt.
- Tests für JSON-/Textspeicher, beschädigte JSON-Daten, fehlenden Speicher und Speicherfehler ergänzt.
- Fehler behoben: Schreibvorgänge melden bei nicht verfügbarem localStorage jetzt korrekt einen Fehler statt einen Erfolg.
- App- und Service-Worker-Cache-Version gemeinsam auf 0.1.7 angehoben.

## Tests ausführen

Im Ordner `v2`:

```bash
npm test
```

Der Testlauf verwendet den integrierten Node.js-Test-Runner und benötigt keine zusätzlichen Pakete.

## Wichtige Einschränkungen

Dies ist weiterhin eine lokale Frontend-Demo. Profil, Spiele, Notizen und Feedback werden im lokalen Browser-Speicher abgelegt. Feedback wird noch nicht an einen Server übertragen. Der Developer Assistant ist in dieser Demo nur ein lokales Entwicklungswerkzeug und noch nicht durch eine echte Besitzerrolle geschützt; vor öffentlicher Freigabe muss der Zugriff serverseitig abgesichert werden. Daten werden noch nicht zwischen Geräten synchronisiert.

Die Offline-Grundlage cached nur die App-Shell. Lokale Daten bleiben browsergebunden; es gibt noch keine geräteübergreifende Synchronisierung oder Konfliktauflösung.

Noch nicht abgeschlossen sind der verifizierte Auth-Produktivtest, die geräteübergreifende Datensynchronisierung, Xbox-Synchronisierung, ein echter Screenshot-/Video-Scanner, das Rewards-Backend, Community und Karten-Backend. Level- und Coins-Werte bleiben lokal bzw. Demo-Platzhalter. Die Supabase-Datenbank und ihre RLS-Regeln sind bereits auf dem gehosteten Projekt eingerichtet; weitere gehostete Auth-, Storage- oder Edge-Function-Konfigurationen wurden nicht vorgenommen.

## Entwicklung

Die Oberfläche liegt im Branch `v2-rebuild`, Ordner `/v2`. Vor einer öffentlichen Veröffentlichung sind technische Tests, Backend-Anbindung und eine vollständige Prüfung erforderlich.
