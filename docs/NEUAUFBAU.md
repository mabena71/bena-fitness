# Supabase neu aufbauen (Nr. 32)

**Notfall-Anleitung, zurzeit nicht nötig.** Am 01.01.2027 stellte sich heraus: Das Projekt «bena-fit» (`slvrawfomzgmyytzdnfx`) war nicht gelöscht, sondern nur **pausiert**. Es liegt in der eigenen Gratis-Organisation «bena-fit» (`iuvhujhnmkwcqxnhyqaq`), nicht in «benaapps GmbH». Am 01.01.2027 fortgesetzt, Daten vollständig.

**Erst prüfen, wenn die Anmeldung «Failed to fetch» meldet:** supabase.com/dashboard/organizations → «bena-fit» → «Resume project».

**Sicherungen** liegen in `.claude/sicherungen/` (nicht im Repo, nie committen: Gesundheitsdaten). Maurice: vorhanden, Probe-Einspielung am 01.01.2027 gegen simulierten Server vollständig. Sabine und Remy: fehlen noch.

## Reihenfolge (wichtig)

1. Projekt anlegen, Region EU (Irland wie bisher, steht so in `datenschutz.html`). Datenbank-Passwort setzt Maurice.
2. `supabase/schema.sql` einspielen.
3. **Bisherige Konten anlegen (Maurice, Sabine, Remy), bevor `invites.sql` eingespielt ist.** Danach verlangt der Trigger für jedes neue Konto einen Einladungscode, und ohne Konto kann niemand einen erzeugen.
4. `supabase/invites.sql` einspielen, erst danach die Registrierung einschalten.
5. Functions bereitstellen: `delete-account`, `notify`, `withings-auth`, `withings-sync` (bei den beiden Withings-Functions Verify JWT AUS, siehe Kopf der Dateien).
6. Site-URL, Redirect-URLs, Brevo-SMTP (Schlüssel trägt Maurice ein), deutsche Mail-Vorlagen: `docs/ANMELDUNG.md`.
7. Neue Adresse und anon key in `js/config.js`, neue Adresse und anon key in `supabase/push-zeitplan.sql`, Version erhöhen, hochladen.
8. Anmelden → Mehr → Daten → Sicherung einspielen → Abgleich abwarten. **Vor dem Verbinden von Withings**, sonst entstehen dieselben Messungen doppelt (`unique (user_id, external_id)`) und der Abgleich bleibt stehen.
9. Withings: Rücksprung-Adresse in der Entwickler-App auf das neue Projekt ändern, Secrets eintragen (Maurice), verbinden.
10. Push: VAPID- und CRON-Secrets, Tresor-Eintrag, `push-zeitplan.sql`.
