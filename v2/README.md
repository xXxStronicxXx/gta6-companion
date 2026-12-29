# Gamer Place — Foundation

Die neue, modulare Grundlage für Gamer Place. Der bisherige Projektinhalt im Repository-Root bleibt unangetastet.

## Aktueller Entwicklungsstand — v0.1.6 + Eingabevalidierung (Entwicklungsstand)

- Responsive App-Oberfläche für Desktop und Mobilgeräte
- Gamer Place Branding, Desktop-Sidebar und mobile Navigation
- Spielerübersicht mit ausdrücklich als Demo gekennzeichneten Werten
- Einführungs-Tutorial beim ersten Start, jederzeit erneut aufrufbar
- Lokales Demo-Spielerprofil mit Spielername und Bio
- Persönliche lokale Spielebibliothek mit Plattformauswahl
- Game Hub pro Bibliothekseintrag mit Status und eigenen Notizen
- Feedback- und Fehlerformular mit Kategorie, Beschreibung, App-Version und Geräteinformationen
- Developer Assistant mit technischer Diagnoseübersicht und JSON-Export\n- Automatische Selbsttests für wichtige Oberflächenelemente, lokalen Speicher sowie Profil- und Bibliotheksdaten\n- Sichtbare Systemprüfungen mit Status und verständlicher Fehlerbeschreibung
- Erfassung von JavaScript-Fehlern und unbehandelten Promise-Fehlern während der Sitzung
- Diagnosebericht enthält App-Version, Geräte-/Bildschirmdaten, Online-Status, Modulstatus und lokale Speicher-Metadaten (Schlüsselname und Zeichenanzahl, keine Speicherwerte)
- Sichtbare App-Meldungen für erfolgreiche Aktionen und Fehler
- Service-Worker-Grundlage mit Cache für App-Shell und Offline-Fallback
- Reduzierte Bewegung bei entsprechender Systemeinstellung

## Struktur

- `index.html` — App-Einstieg und Oberfläche
- `styles/app.css` — Designsystem und responsive Layout
- `src/app.js` — App-Start und UI-Orchestrierung
- `src/core/storage.js` — zentraler Adapter für lokalen JSON-/Textspeicher
- `src/core/validation.js` — gemeinsame Validierung für Spielerprofile und Spieleinträge

- `database/` — review-only SQL-Entwürfe, nicht deployed
- `manifest.webmanifest` — PWA-Metadaten
- `ARCHITECTURE.md` — technische Gesamtarchitektur

## Version 0.1.6

- Profil- und Spieleingaben werden vor dem Speichern zentral geprüft.
- Grenzen für Spielernamen, Bio und Spielnamen sowie erlaubte Plattformwerte werden an einer Stelle definiert.
- Speicherausfälle beim Profil und beim Hinzufügen eines Spiels werden sichtbar gemeldet.

## Version 0.1.5

- Browser-Speicherzugriffe für Profil, Spielebibliothek und Feedback über ein gemeinsames Kernmodul gebündelt.
- JSON-Lese-/Schreibzugriffe sind gegen beschädigte Daten, blockierten Speicher und Speicherquota abgesichert.
- Moduldatei wird vom Service Worker in den App-Shell-Cache aufgenommen.
- Die Daten bleiben weiterhin lokal und sind nicht zwischen Geräten synchronisiert.

## Version 0.1.4

- Fehler in der Funktion zum Schließen des Diagnosefensters behoben.
- App- und Service-Worker-Cache-Version gemeinsam auf 0.1.4 angehoben, damit Browser die korrigierte App-Shell laden.
- Diese Korrektur ist noch nicht durch einen echten Browser-End-to-End-Test auf einer veröffentlichten Seite bestätigt.

## Wichtige Einschränkungen

Dies ist weiterhin eine lokale Frontend-Demo. Profil, Spiele, Notizen und Feedback werden im lokalen Browser-Speicher abgelegt. Feedback wird noch nicht an einen Server übertragen. Der Developer Assistant ist in dieser Demo nur ein lokales Entwicklungswerkzeug und noch nicht durch eine echte Besitzerrolle geschützt; vor öffentlicher Freigabe muss der Zugriff serverseitig abgesichert werden. Daten werden noch nicht zwischen Geräten synchronisiert.

Die Offline-Grundlage cached nur die App-Shell. Lokale Daten bleiben browsergebunden; es gibt noch keine geräteübergreifende Synchronisierung oder Konfliktauflösung.

Noch nicht verbunden sind Benutzerkonten, Datenbank, Xbox-Synchronisierung, echter Screenshot-/Video-Scanner, Rewards-Backend, Community und Karten-Backend. Level- und Coins-Werte bleiben Demo-Platzhalter.

Es wurden keine Änderungen an einem gehosteten Supabase-Projekt vorgenommen.

## Entwicklung

Die Oberfläche liegt im Branch `v2-rebuild`, Ordner `/v2`. Vor einer öffentlichen Veröffentlichung sind technische Tests, Backend-Anbindung und eine vollständige Prüfung erforderlich.
