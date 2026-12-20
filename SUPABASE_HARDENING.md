# Supabase Hardening - Vorschlag (NICHT angewendet)

Dieses Dokument enthält nur SQL-Vorschläge für die Tabelle `public.indie_submissions`.
Schema und RLS wurden im Rahmen des Website-Redesigns **nicht** geändert. Bitte erst im
Supabase-SQL-Editor gegen eine Kopie/Staging prüfen.

Annahmen (bitte mit `\d public.indie_submissions` bzw. im Table Editor abgleichen):
Spalten `artist, title, year, genre, link, email, legal_accepted, quiz (jsonb)`, dazu
vermutlich `id` und `created_at`. Die Website sendet exakt diese acht Felder per
`.insert({...})` und ruft bewusst **kein** `.select()` auf (dafür wäre sonst eine SELECT-Policy nötig).

## 0. Vorab prüfen (Ist-Zustand)

```sql
-- Ist RLS aktiv, welche Policies gibt es?
select relname, relrowsecurity, relforcerowsecurity
from pg_class where oid = 'public.indie_submissions'::regclass;

select policyname, cmd, roles, qual, with_check
from pg_policies where schemaname = 'public' and tablename = 'indie_submissions';

-- Bestehende Zeilen, die neue Constraints verletzen würden:
select id, year, link, email from public.indie_submissions
where year not between 1900 and 2100
   or link !~* '^https://([a-z0-9-]+\.)*apple\.com/'
   or email !~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'
   or legal_accepted is not true;

-- Duplikate, die UNIQUE(email, link) verhindern würden:
select lower(email), link, count(*) from public.indie_submissions
group by 1, 2 having count(*) > 1;
```

## 1. RLS aktivieren, nur INSERT für `anon`

```sql
alter table public.indie_submissions enable row level security;

-- Alte, zu großzügige Policies entfernen (Namen aus Abschnitt 0 einsetzen):
-- drop policy "<name>" on public.indie_submissions;

-- Rechte auf das Nötigste reduzieren
revoke all on public.indie_submissions from anon, authenticated;
grant insert on public.indie_submissions to anon;

-- Nur INSERT, und nur mit bestätigter Rechte-Erklärung
create policy "anon can insert submissions"
  on public.indie_submissions
  for insert
  to anon
  with check (legal_accepted is true);

-- Bewusst KEINE select/update/delete-Policy für anon:
-- Einreichungen sind nur im Dashboard bzw. mit service_role lesbar.
```

Hinweis: Hat die Tabelle eine `serial`/`identity`-ID, braucht `anon` ggf. zusätzlich
`grant usage on sequence public.indie_submissions_id_seq to anon;` (bei `identity` nicht nötig).

## 2. CHECK-Constraints

Die Längen passen zu den `maxlength`-Attributen im Formular (200 / 100 / 254 / 300).

```sql
alter table public.indie_submissions
  add constraint indie_artist_len   check (char_length(btrim(artist)) between 1 and 200),
  add constraint indie_title_len    check (char_length(btrim(title))  between 1 and 200),
  add constraint indie_genre_len    check (char_length(btrim(genre))  between 1 and 100),
  add constraint indie_year_range   check (year between 1900 and 2100),
  add constraint indie_link_apple   check (link ~* '^https://([a-z0-9-]+\.)*apple\.com/' and char_length(link) <= 500),
  add constraint indie_email_format check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  add constraint indie_legal_true   check (legal_accepted is true),
  add constraint indie_quiz_shape   check (
    jsonb_typeof(quiz) = 'object'
    and quiz ?& array['heimat', 'vibe', 'funfact', 'message']
    and octet_length(quiz::text) <= 8000
  );
```

Das Jahr-Maximum ist bewusst statisch (2100): `now()` in CHECK-Constraints ist nicht immutable
und macht Dump/Restore problematisch. Die exakte "aktuelles Jahr"-Prüfung macht der Client.

## 3. Duplikate verhindern: UNIQUE(email, link)

```sql
-- Variante 1 (wie spezifiziert)
alter table public.indie_submissions
  add constraint indie_submissions_email_link_key unique (email, link);

-- Variante 2 (robuster, ignoriert Groß-/Kleinschreibung der E-Mail)
-- create unique index indie_submissions_email_link_uidx
--   on public.indie_submissions (lower(email), link);
```

Verstößt ein Insert dagegen, liefert PostgREST den Fehlercode `23505`. Die Website zeigt dafür
eine eigene Meldung ("Diesen Song hast du mit dieser E-Mail-Adresse bereits eingereicht.").

## 4. Optional

- Spam: Honeypot + Zeitfalle im Formular sind reine Client-Maßnahmen und umgehbar. Für echten
  Schutz: Captcha (z. B. Cloudflare Turnstile) mit einer Edge Function als Insert-Weg
  oder Rate-Limit am Gateway.
- Der anon-Key im Frontend ist öffentlich und gewollt; Schutz bietet ausschließlich RLS.
- `created_at timestamptz not null default now()` ergänzen, falls noch nicht vorhanden.
- Aufbewahrung: regelmäßig bearbeitete/abgelehnte Einreichungen löschen (siehe Abschnitt 6
  der Datenschutzerklärung: Löschung auf Anfrage).

## 5. Rollback

```sql
alter table public.indie_submissions
  drop constraint if exists indie_artist_len,
  drop constraint if exists indie_title_len,
  drop constraint if exists indie_genre_len,
  drop constraint if exists indie_year_range,
  drop constraint if exists indie_link_apple,
  drop constraint if exists indie_email_format,
  drop constraint if exists indie_legal_true,
  drop constraint if exists indie_quiz_shape,
  drop constraint if exists indie_submissions_email_link_key;
drop policy if exists "anon can insert submissions" on public.indie_submissions;
```
