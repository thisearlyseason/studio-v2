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

## Subscription Gating Logic
- **Free features**: chat, schedule, score_tracking, basic_roster, playbook
- **Pro features** (squad_pro and above): All club extension features (facilities, calendar, messaging, schedule_gen, documents, reports), tournaments, payments, attendance, analytics, etc.
- **Elite League only**: club_branding (White Label Branding)
- **Club Manager only**: organization, leagues (hub/management)

## What's Been Implemented

### Session 1 (2026-03-10)
1. Cloned v2 branch to /app/frontend
2. Changed start script to `next dev -p 3000`
3. Fixed missing TeamContext properties
4. Added missing Member fields
5. Added RevenueCat initialization in team-provider
6. Added `full_roster_details` to hasFeature pro features
7. Fixed FirebaseErrorListener - now shows toast instead of crashing app
8. Added `plans` collection to Firestore rules
9. Dependencies installed with yarn
10. App running and demo flow working

### Session 2 (2026-03-10 - Club Platform Extensions)
11. `/club/facilities` - Facility & field management
12. `/club/calendar` - Club-wide calendar
13. `/club/messaging` - Automated broadcast messaging
14. `/club/schedule-generator` - Round-robin schedule generator
15. `/club/documents` - Document management
16. `/club/reports` - Analytics dashboard
17. `/club/branding` - White-label branding
18. `/tournament/[tourneyId]` - Tournament detail with brackets
19. Shell navigation updated with organization items
20. layout.tsx fixed to allow /club/* and /tournament/* without redirect
21. Merged Firestore rules

### Session 3 (2026-03-10 - Pro Gating + Firestore Rules)
22. `hasFeature()` extended with club feature IDs
23. `ProGate` component created
24. All 7 club pages wrapped with ProGate
25. Firestore rules updated with new collections
26. Demo account support

### Session 4 (2026-03-10 - Demo Login Fix + Pro Access Refactor)
27. **FIXED: Demo login flow** - `seedGuestDemoTeam` was never called. Added `useEffect` in team-provider.tsx that reads `seed_demo` URL param, calls `seedSubscriptionData` and `seedGuestDemoTeam`, then redirects to `/feed`
28. **REFACTORED: Pro features scope** - Changed `clubId` to work for ALL Pro users (uses userId as scope), not just club managers
29. **REFACTORED: Calendar page** - Now uses active team's events instead of club-scoped collectionGroup query
30. **REFACTORED: Reports page** - Now uses active team's members, events, and games data
31. **UPDATED: Messaging, Documents, Facilities, Schedule Gen** - `canManage` changed from `isClubManager || isStaff` to just `isStaff` (any Pro user's staff can manage)
32. **RENAMED: Sidebar** - "Organization" section renamed to "Pro Tools"
33. **FIXED: Branding visibility** - Now uses `hasFeature('club_branding')` instead of `isClubManager`
34. All changes tested with testing agent - 100% pass rate

## Pending User Actions
1. **Firebase Rules Deployment** (REQUIRED):
   - Go to: https://console.firebase.google.com/project/studio-6850142148-fe343/firestore/rules
   - Copy contents of `/app/frontend/firestore.rules`
   - Paste and click "Publish"
2. **RevenueCat Key** (Optional - for subscriptions):
   - Get key from: https://app.revenuecat.com -> API Keys
   - Add to `/app/frontend/.env.local`: `NEXT_PUBLIC_REVENUECAT_PUBLIC_SDK_KEY=your_key`

## Prioritized Backlog

### P0 (Critical - User Action Required)
- Deploy Firestore security rules to Firebase Console
- Add RevenueCat public SDK key

### P1 (High Priority)
- Family / Household Accounts (from original PRD)
- Tournament Management enhancements
- Real file upload support (currently URL-only for documents)

### P2 (Nice to Have)
- Mobile responsive improvements
- Push notifications
- Email integration for broadcasts
- Advanced analytics (cross-team comparisons for club managers)
