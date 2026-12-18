# workout

A personal, offline-only Android workout app for dumbbells and a bench.
No accounts, no network, no background syncing. Built with Expo, React Native and TypeScript.

## What it does

- **Today:** today's workout from the weekly plan (missed days move to the next free day),
  a quick check-in (energy, sleep, time), and Full / Short / Express versions.
- **Player:** warm-up, set-by-set logging (weight, reps, reps in reserve), rest timer with
  3-2-1 beeps and vibration, supersets in Short/Express, timed mobility holds, cool-down.
- **Progression:** 5-week blocks with a week-5 deload, and next-time targets that follow the
  ladder: reps → weight → 3 s lowering → 2 s pause → 1.5 reps → harder variation → shorter rest.
- **Calendar:** month view of done / missed / planned / rugby days, and each day's log.
- **Exercises:** setup, focus cue, common mistake, ladder level and history per exercise.
- **Settings:** beeps, vibration, training-day reminder, JSON backup export and import.

## Run it (Android Studio emulator or a USB phone)

```bash
npm install
npx expo run:android
```

After pulling new code, run `npx expo run:android` again.

## Folder map

```
src/
  app/          Screens. Expo Router turns each file into a route.
    (tabs)/       Today, Calendar, Exercises, Settings + the bottom bar.
    player.tsx    The workout player.  summary.tsx  The after-workout screen.
  components/   Small reusable UI pieces.
  data/         The training plan: exercises, workouts, weekly schedule.
  domain/       Pure TypeScript rules: blocks, ladder, missed-day queue, session lengths.
  db/           SQLite migrations, queries and backup.
  feedback/     Beeps, vibration, reminders.
  state/        Settings shared across screens, this week's layout.
  theme/        Colours, spacing, display font.
```

Reggae One font: SIL Open Font License, see `assets/fonts/OFL-ReggaeOne.txt`.
