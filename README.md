# gracefuel. – MVP
Kostenlos und werbefrei. Keine Build-Abhängigkeiten: bewusst HTML/CSS/JavaScript statt React, damit der Einstieg einfach bleibt.

## Lokal starten (Mac)
ZIP entpacken, Terminal öffnen, `cd ` eingeben und den entpackten gracefuel-Ordner ins Terminal ziehen. Enter. Dann `python3 -m http.server 8000` und http://localhost:8000 im Browser öffnen. Python 3 muss installiert sein. Nicht einfach index.html doppelklicken.

## Firebase (optional)
Auf console.firebase.google.com ein Projekt im Spark-Tarif erstellen, Web-App hinzufügen, Konfiguration in config.js einsetzen (keine Admin-Schlüssel). Authentication > Email/Password aktivieren. Firestore erstellen, die mitgelieferten Regeln veröffentlichen. Keine Abrechnung aktivieren. Für Hosting mit installiertem Node.js: `npx firebase-tools login`, `npx firebase-tools use --add`, `npx firebase-tools deploy --only hosting,firestore:rules`. Vor Veröffentlichung Regeln und Kontofunktionen mit Testkonten prüfen. Die Hosting-Domain in Authentication autorisieren. E-Mail-Vorlagen konfigurieren. Nach E-Mail-Bestätigung erneut anmelden. Gastdaten werden nicht automatisch ins Konto übernommen. Synchronisierung beim Speichern und Anmelden; keine Konfliktauflösung zwischen Geräten. Keine Garantie für kostenlose Verfügbarkeit bei ausgeschöpften Kontingenten.

## iPhone
HTTPS-Hosting-Link in Safari öffnen, Teilen > Zum Home-Bildschirm. Offline-Modus für lokale Nutzung nach erstem Laden. Barcode-Suche und Anmeldung benötigen Internet.

## Grenzen
MVP: drei rotierende eigene Bibelparaphrasen (keine lizenzierte Bibelübersetzung), ein Gebet und eine Andacht pro Sprache, sieben Tage Statistik, manuelle Eingabe und EAN-Suche (Open Food Facts, ODbL; Produktdaten prüfen). Keine Kamera, KI, Rezepte, Apple Health, Monatsstatistik oder vollständige Übersetzung aller technischen Meldungen. Standardziele sind Beispiele, keine medizinischen Empfehlungen. Keine getestete produktive Authentifizierung. Vor öffentlichem Start: Datenschutzinformation, Impressum, Datenbankregion, Löschprozesse, Sicherheitsprüfung, Übersetzungen, Datenbanklizenz und Barrierefreiheit prüfen. Lokale Daten sind nicht verschlüsselt durch die App; keine sensiblen Testdaten auf gemeinsam genutzten Geräten. Konto-Löschung benötigt erneute Passwortbestätigung. Keine echte Serverbereitstellung enthalten.

## Version 2 – Training
Trainingspläne mit eigenen Übungen, Satzanzahl, Gewicht, Wiederholungen und Pausen erstellen. Training starten, Sätze abhaken (startet automatisch die jeweilige Pause), Pause manuell starten/überspringen, Training abschließen oder verwerfen. Historie und Fortschritt pro Übung (Bestgewicht, Volumen) ansehen. Abgeschlossene Sätze des letzten Trainings werden vorgeschlagen. Änderungen werden lokal gespeichert und bei verifiziertem Firebase-Konto wie die bisherigen Daten synchronisiert. Timer basiert auf einer Endzeit; keine Audioausgabe, damit Spotify nicht unterbrochen wird. Kein Alarm bei gesperrtem Bildschirm. Sechs Sprachen für Trainingsoberfläche. Keine echte Geräteprüfung erfolgt.

## GitHub Pages vom iPhone
ZIP in Dateien entpacken. In Safari auf github.com ein Repository erstellen (für kostenloses Pages öffentlich). Über Add file > Upload files alle Dateien aus dem entpackten Ordner direkt ins Repository laden, nicht das ZIP. Commit changes. Settings > Pages > Deploy from a branch > main / (root) > Save. Den angezeigten HTTPS-Link in Safari öffnen. Keine privaten Daten oder Admin-Schlüssel hochladen. GitHub Pages ist für nichtkommerzielle Projekte gedacht. Firebase-Konfiguration und Regeln separat wie oben einrichten; vor öffentlichem Start Datenschutz und Sicherheit prüfen.
