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
- `/app/frontend/src/app/public/` - Public shareable pages (no auth required)
- `/app/frontend/src/components/providers/team-provider.tsx` - Global state context
- `/app/frontend/src/components/layout/Shell.tsx` - Sidebar and main layout

## Sidebar Navigation (Current)
- **TACTICAL SWITCHER**: Squad selector + Create Starter/Pro Team + Squad Profile
- **SQUAD OPERATIONS** (flat list): Feed, Schedule, Leagues, Tournaments, Scorekeeping, Playbook, Facilities, Volunteer, Fundraising, Chats, Roster, Library
- **RESOURCES**: Tactical Manual, Pricing & Plans
- **Footer**: User avatar + name + "Account Settings"

## Subscription Tiers
- **Free**: chat, schedule, score_tracking, basic_roster, playbook
- **Pro** (squad_pro+): All features including leagues (view), tournaments, facilities
- **Elite League only**: club_branding, leagues (manage/create)

## Public Shareable Pages
- `/public/tournament/[tourneyId]` - Public Spectator Hub (Match Bracket, Leaderboard, Participating Teams)
- `/public/league/[leagueId]` - Public League Hub (Standings, Match Results, Enrolled Teams)
- Firestore rules updated: `allow read: if true;` for tournaments and leagues collections

## What's Been Implemented

### Sessions 1-5 (Foundation)
- Cloned v2 branch, fixed errors, built club extensions, demo login fix, family page, enhanced squad selector

### Session 6 - Sidebar Overhaul + League Fix + Elite Tournaments
- Sidebar rewritten to match user screenshots (flat nav, 2 section headers)
- League creation fixed (inline dialog with addDoc)
- Elite Tournament amber/gold color differentiation

### Session 7 - Public Shareable Pages
- **Public Tournament Page**: Match Bracket, Leaderboard, Participating Teams, Elite amber/gold styling
- **Public League Page**: Standings table (GP/W/L/D/GD/PTS), Match Results, Enrolled Teams
- **Share URL banners**: Tournament detail has "Public Spectator Hub" banner with Copy/Open buttons
- **League share links**: Each managed league shows "Public Hub URL" with Copy Link/Open
- **Firestore rules updated**: Tournaments and leagues collections now allow public reads
- All tested - public pages confirmed working without authentication

## Pending User Actions
1. **Redeploy Firestore Rules**: The updated rules at `/app/frontend/firestore.rules` now allow public reads for tournaments/leagues. User must redeploy to Firebase Console.
2. **RevenueCat Key**: Add `NEXT_PUBLIC_REVENUECAT_PUBLIC_SDK_KEY` to `.env.local`

## Prioritized Backlog

### P1 (Next)
- Schedule Generator integrated into League detail page (Tactical Schedule Generator)
- Enhanced Elite Tournament: compliance waivers in tournament detail, team roster view
- Family/Household accessible via Settings with parent-specific visibility
- Mobile bottom navigation bar

### P2 (Backlog)
- Real file upload for documents
- Push notifications, email integration
- Advanced analytics, player stats tracking
- Public waiver signing page for tournaments
