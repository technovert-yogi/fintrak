# Fintrak - Finance Tracker

A full-stack finance tracking app for India with automatic transaction detection, budget management, and smart alerts.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo SDK 54), Expo Router, Zustand, Axios |
| Backend | NestJS, Prisma ORM, PostgreSQL |
| Auth | Google OAuth + Phone OTP (JWT) |
| Fonts | Syne (headings) + DM Sans (body) |

## Project Structure

```
fintrak/
├── mobile/           React Native Expo app
│   ├── app/          Expo Router screens
│   ├── src/
│   │   ├── components/   Reusable UI components
│   │   ├── services/     API client (Axios)
│   │   ├── stores/       Zustand state stores
│   │   ├── theme/        Design tokens
│   │   └── types/        TypeScript interfaces
│   └── .env
├── backend/          NestJS API server
│   ├── src/
│   │   ├── auth/         Google OAuth + Phone OTP
│   │   ├── users/        User profile CRUD
│   │   ├── categories/   Category management
│   │   ├── transactions/ Transaction CRUD + summary
│   │   ├── budgets/      Budget CRUD
│   │   ├── notifications/ Notification management
│   │   └── prisma/       Database service
│   ├── prisma/       Schema + migrations + seed
│   └── .env
└── finance-tracker-app.jsx   Original prototype (reference)
```

## Screens

1. **Splash** - Auto-transitions after 2s, routes based on auth state
2. **Onboarding** - 3-slide carousel with skip
3. **Login** - Google OAuth button + phone number entry
4. **OTP** - 6-digit input with countdown timer
5. **Setup** - Budget slider + SMS/notification permission toggles
6. **Dashboard** - Live budget card, category progress bars, recent transactions
7. **Transactions** - Grouped by date, filter chips, pull-to-refresh
8. **Add Transaction** - Expense/income toggle, category grid, amount input
9. **Notifications** - Smart alerts with warning/info/success/alert states
10. **Profile** - Toggles, budget edit, menu items, logout

## Backend Setup

### Prerequisites

- Node.js 18+
- PostgreSQL running locally

### Steps

```bash
cd fintrak/backend

# Install dependencies
npm install

# Configure environment
# Edit .env if needed (defaults work with local PostgreSQL)
cat .env
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fintrak
# JWT_SECRET=fintrak-jwt-secret-change-me
# MASTER_OTP=9999
# GOOGLE_CLIENT_ID=placeholder-google-client-id
# PORT=3000

# Create the database
createdb fintrak

# Generate Prisma client + run migrations
npx prisma generate
npx prisma migrate dev --name init

# Seed default categories
npx prisma db seed

# Start the server
npm run start:dev
```

The API runs at `http://localhost:3000/api`.

### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/send-otp | No | Send OTP to phone |
| POST | /api/auth/verify-otp | No | Verify OTP, get JWT |
| POST | /api/auth/google | No | Google OAuth login |
| GET | /api/users/me | Yes | Get current user |
| PUT | /api/users/me | Yes | Update profile |
| GET | /api/categories | Yes | List categories |
| POST | /api/categories | Yes | Create custom category |
| GET | /api/transactions | Yes | List transactions (paginated) |
| POST | /api/transactions | Yes | Create transaction |
| GET | /api/transactions/summary | Yes | Monthly summary |
| GET | /api/budgets | Yes | List budgets |
| POST | /api/budgets | Yes | Create/upsert budget |
| PUT | /api/budgets/:id | Yes | Update budget |
| GET | /api/notifications | Yes | List notifications |
| PUT | /api/notifications/:id/read | Yes | Mark notification read |
| PUT | /api/notifications/read-all | Yes | Mark all read |

### Master OTP

For development, set `MASTER_OTP=9999` in `.env`. Any phone number will accept `9999` as a valid 6-digit OTP (`999900` or input `9999` followed by `00`). The master OTP is a 4-digit code stored directly — enter it as the first 4 digits of the 6-digit OTP field (pad with zeros: `999900`).

## Mobile Setup

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator or Android Emulator (or Expo Go on physical device)

### Steps

```bash
cd fintrak/mobile

# Install dependencies (already done if you cloned fresh)
npm install

# Configure environment
# Edit .env to point to your backend
cat .env
# EXPO_PUBLIC_API_URL=http://localhost:3000/api
# EXPO_PUBLIC_GOOGLE_CLIENT_ID=placeholder-google-client-id

# Start Expo dev server
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan QR with Expo Go.

### For physical device testing

Update `EXPO_PUBLIC_API_URL` in `.env` to use your machine's local IP:
```
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000/api
```

## Design System

The app uses a dark theme inspired by modern fintech apps:

| Token | Value | Usage |
|-------|-------|-------|
| bg | `#0A0E1A` | Screen backgrounds |
| surface | `#111827` | Tab bar, overlays |
| card | `#161D2E` | Card backgrounds |
| border | `#1E2D45` | Borders, dividers |
| teal | `#00D4AA` | Primary accent, positive amounts |
| red | `#FF4D6D` | Negative amounts, over-budget |
| amber | `#F59E0B` | Warnings |

Typography: **Syne** (headings, amounts) + **DM Sans** (body text).
