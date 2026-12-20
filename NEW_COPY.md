# NEW_COPY - neue Texte zur Freigabe durch Andy

Alle Texte unten sind **neu** (bestehende Inhalte blieben wortgleich). Bitte prüfen/korrigieren.
Alle Aussagen stützen sich nur auf vorhandene Fakten (Seitentexte, Spiel, Datenschutzerklärung, Formular).

## Startseite (index.html)

Navigation / Allgemein
- Nav-Links: "Features", "Indie Spotlight", "FAQ"
- Nav-Button: "Song einreichen"
- Skip-Link: "Zum Inhalt springen"
- Aria-Labels: "Hauptnavigation", "Beatmaster Startseite", "Footer"

Hero
- Sekundärer CTA: "Song einreichen (Indie Spotlight)"
- Headline leicht umstrukturiert (Text identisch): "Fühl den Beat." / "Meister das Quiz." (zweite Zeile im Gradient)

Zahlen-Band (Zähler-Animation)
- "2000+" / "Songs"  (aus "Über 2000 Songs")
- "2" / "Plattformen: iOS & Android"
- "4" / "Quiz-Fragen pro Indie-Song"  (4 Kategorien im Formular)

Indie-Spotlight-Sektion
- Tag: "Indie Spotlight"
- Headline: "Dein Song im Spiel."
- Subline (aus indie.html übernommen): "Reiche deinen Song ein und werde Teil des nächsten Updates!"
- Ablauf: "Link" -> "4 Fragen" -> "fertig" - "ca. 3 Min"  (3 Min ist die Vorgabe aus dem Auftrag, bitte bestätigen)
- Vorteil 1: "Kostenlose Bühne" - "Aufstrebende Künstler bekommen bei uns eine kostenlose Bühne."
- Vorteil 2: "Direkt im Spiel" - "Dein Song wird direkt in unser Spiel integriert."
- Vorteil 3: "Fragen selbst gestalten" - "Du schreibst die Quiz-Fragen zu deinem Song selbst."
- Button: "Song einreichen"

FAQ
- Überschrift: "FAQ"
- F: "Ist Beatmaster kostenlos?" A: "Ja, du kannst Beatmaster kostenlos laden. Die App finanziert sich über Werbung, Details stehen in der Datenschutzerklärung."  (Werbung laut Datenschutzerklärung: "To keep the app free ...")
- F: "Für welche Geräte gibt es Beatmaster?" A: "Beatmaster gibt es für iOS im App Store und für Android bei Google Play."
- F: "Was ist der Indie Spotlight?" A: "Der Indie Spotlight ist eine kostenlose Bühne für aufstrebende Künstler. Eingereichte Songs werden direkt in unser Spiel integriert. Jetzt einreichen."
- F: "Welche Rechte muss ich für eine Einreichung haben?" A: "Du bestätigst, dass du Urheber oder Rechteinhaber bist, und erlaubst Beatmaster, die 30-Sekunden-Preview deines Songs kostenlos im Rahmen des Spiels zu verwenden."
- F: "Wie erreiche ich den Support?" A: "Schreib eine E-Mail an candystudio@gmx.at."
- Dieselben FAQ-Texte stehen im JSON-LD (FAQPage) im head von index.html. Bei Textänderungen beide Stellen anpassen.

CTA-Band
- Headline: "Fühl den Beat. Jetzt kostenlos laden."
- Button: "Song einreichen"

Support-Sektion
- Nur für Screenreader (unsichtbare Überschrift): "Support"

## SEO / Meta (alle Seiten)

- index.html description: "Beatmaster: Das ultimative Musik-Quiz für dein Smartphone. Höre Song-Schnipsel und beweise dein Wissen. Kostenlos laden für iOS und Android."
- og:description / twitter:description (index): "Höre Song-Schnipsel und beweise dein Wissen. Das ultimative Musik-Quiz für dein Smartphone."
- indie.html description: "Reiche deinen Song beim Beatmaster Indie Spotlight ein: Apple-Music-Link, 4 Quiz-Fragen, fertig in ca. 3 Minuten. Kostenlose Bühne direkt im Spiel."
- indie.html og:title: "Beatmaster Indie Spotlight - Song einreichen"; og:description: "Link, 4 Fragen, fertig: Reiche deinen Song ein und werde Teil des nächsten Updates!"
- privacy.html description: "Privacy Policy of the BeatMaster music quiz app and website: data we process, third-party services, the Indie Spotlight submission form and your GDPR rights."
- JSON-LD MobileApplication: Kategorie "GameApplication", Preis 0 EUR (kostenlos laden), keine Bewertungen (bewusst nichts erfunden).

## Indie-Formular (indie.html) - DE / EN

Neu: Wizard-Schritte
- Schritt-Titel: "Dein Song" / "Details" / "Quiz-Baukasten" / "Rechte & Absenden"
- Schritt-Label: "Schritt {n}/4"  (EN: "Step {n}/4")
- Schritt 1: "Füge den Apple-Music-Link ein. Künstler, Titel, Jahr und Genre füllen wir wenn möglich automatisch vor."
- Schritt 2: "Noch ein paar Eckdaten zu deinem Song und wie wir dich erreichen."
- Schritt 4: "Fast geschafft. Bitte bestätige noch die Rechte an deinem Song."
- Prefill-Hinweis: "Daten aus Apple Music übernommen. Bitte kurz prüfen."
- Aufklapper: "Falsche Antworten (Optional)"
- Platzhalter Genre: "z.B. Indie Pop, Rock..." (war vorher fest im HTML)
- Datenschutz-Hinweis: "Hinweise zur Verarbeitung deiner Daten, auch deiner E-Mail-Adresse, findest du in der Datenschutzerklärung."
- Buttons: "Zurück", "Weiter", "Wird gesendet ..."
- Entwurf: "Entwurf wiederhergestellt." + "Deine E-Mail-Adresse wird nicht gespeichert." + "verwerfen"
- Fehler (inline): "Bitte dieses Feld ausfüllen." / "Bitte die richtige Antwort ausfüllen."
  (bestehend und unverändert: Jahr, Apple-Link, E-Mail, rechtliche Bestätigung; das Jahr-Maximum ist jetzt dynamisch "{max}")
- Fehler (Senden): "Keine Internetverbindung. Bitte prüfe deine Verbindung und versuche es erneut." / "Diesen Song hast du mit dieser E-Mail-Adresse bereits eingereicht." / (generisch, bestehend) "Fehler beim Senden. Bitte versuche es später noch einmal."
- Noscript: "Für das Einreichungsformular wird JavaScript benötigt."
- Danke-Zustand: Überschrift "Song eingereicht!", Text (bestehend) "Danke! Dein Song wurde erfolgreich eingereicht. Wir melden uns!", Button "Mit Freunden teilen", Share-Text "Reiche deinen Song beim Beatmaster Indie Spotlight ein!", "Link kopiert.", "Link konnte nicht kopiert werden.", "Hol dir die App und spiel mit:", "Zurück zur Startseite"
- Entfernte i18n-Keys: basisTitle, quizBuilderTitle (ersetzt durch Wizard-Schritt-Titel), errAnswers (jetzt pro Feld: errAnswer)
- Die englische Fassung aller Texte steht in `assets/js/indie.js` (translations.en).

## Datenschutzerklärung (privacy.html), Abschnitt 6 - bitte rechtlich prüfen

- Neuer Abschnitt "6. Indie Spotlight Submission Form (Website)" (EN) inkl. deutscher Kurzfassung:
  verarbeitete Daten, Speicherort (Supabase), lokaler Entwurf im Browser (ohne E-Mail),
  iTunes-Lookup beim Einfügen eines Apple-Music-Links, Aufbewahrung/Löschung auf Anfrage an candystudio@gmx.at.
- "Last Updated" von "April 2026" auf "December 2026" geändert.
- Bewusst keine Angaben zu Rechtsgrundlage (Art. 6 DSGVO), Serverstandort oder konkreter Aufbewahrungsfrist,
  weil dazu keine Fakten vorliegen. Bitte ergänzen bzw. juristisch prüfen.

## Sonstige Texte

- Download-Seite: unverändert (nur Optik; "Zurück zur Website" wie vorher).
- Footer unverändert (Indie Spotlight, Datenschutz, Kontakt).
