# HUSTMATE

React/Vite website for HUST student peer matching, hangouts, campus places and direct messages.

## Run locally

1. Use Node.js 20.19+ or 22.12+.
2. Create `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for the HUSTMATE Supabase project. `VITE_GEMINI_API_KEY` is optional for AI Buddy.
3. Run `npm ci` and `npm run dev`.

The `VITE_` prefix exposes a value to the browser. Do not put a Supabase service role key in `.env`.

## Database update for TL-001 to TL-012

Run [supabase/migrations/20261208_hustmate_community.sql](supabase/migrations/20261208_hustmate_community.sql) in the Supabase SQL Editor for the same project as `.env`. It creates the base public tables when absent, then adds matching preference columns, direct messages, hangout participation, notifications and access policies. Review existing public tables first if the project already has a custom schema.

The app can build before the migration, but the new chat and hangout actions require it. Test those actions with two different HUST accounts after running the SQL.

## Checks

- `npm run lint`
- `npm test`
- `npm run build -- --configLoader native` (the native loader works in the current Windows sandbox)

New hangouts use a date/time picker and store ISO timestamps. Existing free-text `time` values may need a one-time data cleanup for fully uniform formatting.
