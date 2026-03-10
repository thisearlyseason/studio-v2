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

## Sidebar Navigation (Current)
### Squad Operations (flat list, no per-group headers)
Feed, Schedule, Leagues, Tournaments, Scorekeeping, Playbook, Facilities, Volunteer, Fundraising, Chats, Roster, Library
### Resources
Tactical Manual, Pricing & Plans
### Footer
User avatar + name + "Account Settings"

## Subscription Tiers
- **Free**: chat, schedule, score_tracking, basic_roster, playbook
- **Pro** (squad_pro+): All features including leagues (view), tournaments, facilities, etc.
- **Elite League only**: club_branding, leagues (manage/create)

## What's Been Implemented

### Session 1-3 - Initial Setup + Club Extensions + Pro Gating
- Cloned v2 branch, fixed TypeScript/runtime errors
- Built 7 club feature pages with ProGate component
- Feature gating with subscription plans

### Session 4 - Demo Login Fix + Pro Access Refactor
- Fixed demo login (seedGuestDemoTeam never called)
- Refactored clubId for all Pro users
- Calendar/Reports refactored to team-scoped queries

### Session 5 - Family, Tournaments, Leagues, Squad Selector
- Family/Household page with child registration
- Tournament enhancements (import teams, auto-advance brackets)
- League tab visible for all Pro users
- Enhanced Squad Selector (Profile, Create Starter/Pro Team)

### Session 6 - Sidebar Overhaul + League Fix + Elite Tournaments
- **Sidebar completely rewritten**: Flat nav matching user screenshots - "TACTICAL SWITCHER", "SQUAD OPERATIONS" (12 items), "RESOURCES" (2 items), footer with user name + Account Settings
- **Removed "Pro Tools" section** - features merged into main nav
- **Renamed**: Dashboard→Feed, Scores→Scorekeeping, Documents+Library→Library
- **League creation fixed**: Was navigating to /leagues/new (didn't exist). Now uses inline Dialog with addDoc to Firestore. Includes Event Title, Start/End Date, Location, Description, Compliance Setup with Individual Waiver toggle
- **Elite Tournament differentiation**: Elite tournaments get amber/gold color scheme, "ELITE" badge, different hover states. Toggle in create dialog.
- **Tournaments as separate nav item** with Swords icon
- **Alerts/Broadcast**: Megaphone icon in header (top right) opens broadcast modal for coaches
- All changes tested - 100% pass rate

## Pending User Actions
1. **Firebase Rules Deployment**: Deploy `/app/frontend/firestore.rules` to Firebase Console
2. **RevenueCat Key**: Add `NEXT_PUBLIC_REVENUECAT_PUBLIC_SDK_KEY` to `.env.local`

## Prioritized Backlog

### P0 (User Action)
- Deploy Firestore rules
- Add RevenueCat key

### P1 (Next)
- Schedule Generator integrated into League detail page (Tactical Schedule Generator with match length, games/day/facility, schedule times, games/team)
- Enhanced Elite Tournament features: shareable public URL, team roster view, compliance waivers, leaderboard
- Family/Household accessible via settings with special parent visibility
- Mobile navigation bar (bottom nav for mobile)

### P2 (Backlog)
- Real file upload for documents
- Push notifications
- Email integration for broadcasts
- Advanced cross-team analytics
- Player stats tracking
