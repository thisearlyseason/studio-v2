# The Squad - Sports Team Management Platform

## Original Problem Statement
Clone GitHub repo https://github.com/thisearlyseason/studio/tree/v2, get it running, fix errors, and build new features.

## Architecture

### Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Firebase Auth + Firestore (real-time database)
- **Subscriptions**: RevenueCat (web SDK)
- **AI**: Google Genkit (configured)
- **Hosting**: Emergent platform, port 3000

### Key Directories
- `/app/frontend/src/app/(dashboard)/` - All dashboard pages
- `/app/frontend/src/components/providers/team-provider.tsx` - Global state context
- `/app/frontend/src/firebase/` - Firebase config, hooks, utilities
- `/app/frontend/firestore.rules` - Firestore security rules

### Firebase Project
- Project ID: `studio-6850142148-fe343`
- Config: `/app/frontend/src/firebase/config.ts` (hardcoded)
- Anonymous auth: ENABLED (for demos)

## Core Features (Existing)
- **Auth**: Email/password + Anonymous (demo mode)
- **Teams**: Create/join teams, roster management, squad codes
- **Dashboard**: Feed, roster, schedule, playbook, chats
- **Events**: Games, drills, events management
- **League & Tournament**: Brackets, live scores, scorekeeper
- **Club/Organization**: Multi-team management
- **Subscriptions**: Free / Pro / Elite tiers via RevenueCat
- **Demos**: Starter, Elite Squad, Player, Parent, Tournament, Club demos

## What's Been Implemented (Session 1 - 2026-03-10)
1. ✅ Cloned v2 branch to /app/frontend
2. ✅ Changed start script to `next dev -p 3000`
3. ✅ Fixed missing TeamContext properties: `isRCInitialized`, `isSuperAdmin`, `updateTeamHero`, `isMembersLoading`
4. ✅ Added missing Member fields: `parentEmail`, `emergencyContactName`, `emergencyContactPhone`, `notes`
5. ✅ Added RevenueCat initialization in team-provider
6. ✅ Added `full_roster_details` to hasFeature pro features
7. ✅ Fixed FirebaseErrorListener - now shows toast instead of crashing app
8. ✅ Added `plans` collection to Firestore rules
9. ✅ Dependencies installed with yarn
10. ✅ App running and demo flow working

## Known Issues / Pending Actions (User Must Do)
1. **Firebase Rules Deployment** (REQUIRED):
   - Go to: https://console.firebase.google.com/project/studio-6850142148-fe343/firestore/rules
   - Copy contents of `/app/frontend/firestore.rules`
   - Paste and click "Publish"
2. **RevenueCat Key** (Optional - for subscriptions):
   - Get key from: https://app.revenuecat.com → API Keys
   - Add to `/app/frontend/.env.local`: `NEXT_PUBLIC_REVENUECAT_PUBLIC_SDK_KEY=your_key`

## Prioritized Backlog

### P0 (Critical - User Action Required)
- Deploy Firestore security rules to Firebase Console
- Add RevenueCat public SDK key

### P1 (High Priority - New Features)
- TBD (awaiting user direction)

### P2 (Nice to Have)
- TBD (awaiting user direction)
