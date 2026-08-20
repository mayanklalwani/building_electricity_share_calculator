# Building Electricity Share Calculator

Mobile-first Progressive Web App for splitting a residential building's monthly electricity bill across flats.

**V1:** No login, no backend, no database. All calculation and history stay on the device.

## Features

- Enter bill amount, units, and motor/boring sub-meter readings
- Toggle which flats are occupied
- Instant per-flat shares with whole-rupee rounding
- Totals always reconcile to the exact bill amount
- Expandable calculation breakdown
- Share via Web Share API / clipboard (WhatsApp-friendly text)
- Local monthly history
- Editable building settings
- Installable PWA (Android Add to Home Screen)

## Stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- localStorage
- `@ducanh2912/next-pwa` for service worker / offline

## Project structure

```
src/
  app/           # Pages (calculator, history, settings)
  components/    # UI components
  lib/
    calculator.ts   # Pure calculation engine
    calculator.test.ts
    storage.ts
    share.ts
    defaults.ts
  types/
public/          # Manifest + icons
```

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tests

```bash
npm test
```

Unit tests cover the calculation engine (occupancy variants, rounding, validation).

## Production build

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push this repo to GitHub (or import the folder in Vercel).
2. In [Vercel](https://vercel.com): **Add New Project** → import the repo.
3. Framework preset: **Next.js** (auto-detected).
4. No environment variables required.
5. Click **Deploy**.

Or with Vercel CLI:

```bash
npm i -g vercel
vercel
```

## Install as PWA on Android

1. Open the deployed HTTPS URL in Chrome.
2. Menu (⋮) → **Add to Home screen** / **Install app**.
3. Launch from the home screen icon — it opens in standalone mode.

## Share with family

Send them the Vercel URL. Each person’s history and settings stay on their own device.

## Default building setup

| Flat | Name | Motor allocation | Rounding adjustment |
|------|------|------------------|---------------------|
| 1 | Ground Floor | Yes (default) | Yes (default) |
| 2 | First Floor | Shares motor | No |
| 3 | Second Floor - A | Shares motor | No |
| 4 | Second Floor - B | Shares motor | No |

Motor/boring cost is split equally among **all occupied** flats. Remaining common cost is split among occupied flats **excluding** the motor allocation flat. The rounding adjustment flat absorbs whole-rupee differences so shares sum to the bill.

## Privacy

- No analytics
- No ads
- No accounts
- Data never leaves the browser
