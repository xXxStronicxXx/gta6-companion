# KYREN361 GTA VI Companion – App-Plattform

## Ziel
Die bestehende Companion-PWA wird schrittweise zu einer Mehrbenutzer-App ausgebaut. Bestehende Spiel- und Kartenfunktionen bleiben erhalten.

## Architektur
- **Frontend:** bestehende mobile PWA; später installierbar und optional als native App-Hülle.
- **Authentifizierung:** Supabase Auth (E-Mail/Passwort; weitere Loginmethoden später).
- **Datenbank:** Supabase Postgres.
- **Zugriffsschutz:** Row Level Security (RLS) auf jeder nutzerbezogenen Tabelle.
- **Rollen:** normale Nutzer und Admin. Admin-Rechte werden ausschließlich serverseitig vergeben, niemals aus einem frei editierbaren Client-Feld akzeptiert.
- **Öffentliche Inhalte:** allgemeine GTA-VI-Informationen, freigegebene Community-Inhalte und öffentliche Fundorte.
- **Private Inhalte:** persönliche Notizen, eigene Fundorte, Einstellungen und Sammlungen; nur für den jeweiligen Eigentümer.
- **Adminbereich:** nur nach serverseitiger Prüfung der Admin-Rolle zugänglich.

## Sicherheitsregeln
1. Keine Service-Role-Keys oder anderen geheimen Schlüssel im Frontend oder GitHub-Repository.
2. Der Browser erhält nur den öffentlichen Supabase-Anon/Publishable-Key; RLS muss jede Datenbankoperation begrenzen.
3. Private Datensätze erhalten eine user_id und Policies mit auth.uid() = user_id.
4. Admin-Policies prüfen eine vertrauenswürdige serverseitige Rolle bzw. geschützte Custom Claims.
5. Keine privaten Daten in öffentlichen GitHub-Dateien, statischen JSON-Dateien oder öffentlichen API-Antworten.
6. HTTPS, sichere Session-Verwaltung und sichere Passwort-Wiederherstellung.
7. Datenmigration aus localStorage nur nach ausdrücklicher Nutzeraktion; vorhandene lokale Backups bleiben möglich.

## Geplante Umsetzung in Etappen
1. Backend-Projekt anlegen und sichere Konfiguration verbinden.
2. Authentifizierung und Nutzerprofil einführen.
3. Datenmodell und RLS-Policies für private Daten implementieren und testen.
4. Admin-Rolle sicher einrichten und privaten Adminbereich ergänzen.
5. Bestehende Funktionen schrittweise auf Nutzer-/Cloud-Daten umstellen; lokale Nutzung und Export/Backup berücksichtigen.
6. Tests für Zugriffstrennung, Logout, Sitzungsablauf und unberechtigte Zugriffe.

## Noch erforderlich
Ein Supabase-Projekt muss vom Projektinhaber angelegt werden. Danach werden Projekt-URL und öffentlicher Publishable/Anon-Key in der Frontend-Konfiguration hinterlegt. **Niemals** den Service-Role-Key teilen oder in GitHub einchecken.

## Status
Planungsgrundlage. Noch keine Authentifizierung oder Datenbank aktiv; bis zur Einrichtung des Backends ist der bestehende GitHub-Pages-Build weiterhin eine öffentliche statische App.
