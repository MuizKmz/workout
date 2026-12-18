# workout

A personal, offline-only Android workout app. Built with Expo, React Native and TypeScript.
No accounts, no network, no background syncing.

## Run it

```bash
npm install
npx expo start        # then press "a" or scan the QR code with Expo Go on your phone
npx tsc --noEmit      # type check
```

## Folder map

```
src/
  app/          Screens. Expo Router turns each file into a route.
    _layout.tsx   Wraps every screen; opens the SQLite database.
    index.tsx     The Today screen ("/").
  components/   Small reusable UI pieces (week dots, mode picker).
  data/         The training plan: exercises, workouts, weekly schedule.
  domain/       Pure TypeScript logic (no React): types, Full/Short/Express rules, dates.
  db/           SQLite: migrations and the queries the screens call.
  theme/        Colours and spacing.
```

Rule of thumb: screens show things, `domain/` decides things, `db/` remembers things.
