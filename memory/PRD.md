# The Squad - Sports Team Management Platform

## Original Problem Statement
Clone GitHub repo https://github.com/thisearlyseason/studio/tree/v2, get it running, fix errors, and build new features per user's Club Platform Extensions PRD.

## Architecture
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Firebase Auth + Firestore (real-time database, client-side)
- **Subscriptions**: RevenueCat (web SDK)
- **Hosting**: Emergent platform, port 3000

## Key Directories
- `/app/frontend/src/app/(dashboard)/` - All dashboard pages
- `/app/frontend/src/components/providers/team-provider.tsx` - Global state context
- `/app/frontend/src/components/layout/Shell.tsx` - Sidebar and main layout
- `/app/frontend/src/firebase/` - Firebase config, hooks, utilities
- `/app/frontend/firestore.rules` - Firestore security rules

## Subscription Tiers
- **Free**: chat, schedule, score_tracking, basic_roster, playbook
- **Pro** (squad_pro+): All club features, tournaments, payments, attendance, analytics, leagues (view), family
- **Elite League only**: club_branding, leagues (manage/create)
- **Club Manager**: organization hub

## What's Been Implemented

### Session 1 - Initial Setup (2026-03-10)
- Cloned v2 branch, configured Next.js on port 3000
- Fixed TypeScript/runtime errors in TeamContext, feed, RevenueCatPaywall
- Added FirebaseErrorListener (toast instead of crash)
- Installed dependencies with yarn

### Session 2 - Club Platform Extensions (2026-03-10)
- Built all 7 club feature pages: facilities, calendar, messaging, schedule-generator, documents, reports, branding
- Created ProGate component for feature gating
- Added Shell navigation with Organization section
- Fixed layout.tsx for /club/* and /tournament/* routes
- Merged Firestore rules

### Session 3 - Pro Gating (2026-03-10)
- Extended hasFeature() with club feature IDs
- Wrapped all club pages with ProGate
- Updated Firestore rules with new collections

### Session 4 - Demo Login Fix + Pro Access Refactor (2026-03-10)
- **FIXED:** Demo login - seedGuestDemoTeam was never called. Added useEffect in team-provider.tsx
- Refactored clubId to work for ALL Pro users (uses userId as scope)
- Calendar and Reports refactored to team-scoped queries
- Renamed sidebar "Organization" → "Pro Tools"

### Session 5 - Family, Tournaments, Leagues, Squad Selector (2026-03-10)
- **Family/Household Page** (`/family`): Guardian card, child registration dialog, join-team-for-child, activate-login, stats cards, linked-teams view
- **Tournament Enhancements**: Import teams from platform, auto-advance bracket winners in elimination format, multi-round bracket generation with semifinals/finals, enhanced standings with GD/draws
- **League Tab**: Now visible for all Pro users (not just elite_league). Only elite_league can create/manage leagues
- **Squad Selector Enhanced**: Dropdown now includes Squad Profile, Create Starter Team, Create Pro Team (conditional on quota)
- All changes tested with testing agent - 100% pass rate

## Pending User Actions
1. **Firebase Rules Deployment**: Go to Firebase Console → Firestore Rules → paste contents of `/app/frontend/firestore.rules`
2. **RevenueCat Key**: Add to `.env.local`: `NEXT_PUBLIC_REVENUECAT_PUBLIC_SDK_KEY=your_key`

## Prioritized Backlog

### P0 (User Action Required)
- Deploy Firestore security rules to Firebase Console
- Add RevenueCat public SDK key

### P1 (High Priority)
- Real file upload support (currently URL-only for documents/files)
- Push notifications for broadcasts and alerts
- Email integration for team communication

### P2 (Nice to Have)
- Mobile responsive improvements
- Advanced analytics (cross-team comparisons for club managers)
- Tournament scheduling with date/time per match
- Waiver/consent management for minors
- Player stats tracking
