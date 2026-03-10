# The Squad - Sports Team Management Platform

## Original Problem Statement
Clone GitHub repo https://github.com/thisearlyseason/studio/tree/v2, get it running, fix errors, and build new features per user's Club Platform Extensions PRD.

## Architecture
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Firebase Auth + Firestore (real-time database, client-side)
- **Subscriptions**: RevenueCat (web SDK)
- **Hosting**: Emergent platform, port 3000

## Sidebar Navigation (Desktop)
- **TACTICAL SWITCHER**: Squad selector + Create Starter/Pro Team + Squad Profile
- **SQUAD OPERATIONS** (flat list): Feed, Schedule, Leagues, Tournaments, Scorekeeping, Playbook, Facilities, Volunteer, Fundraising, Chats, Roster, Library
- **RESOURCES**: Tactical Manual, Pricing & Plans
- **Footer**: User avatar + name + "Account Settings"

## Mobile Bottom Nav
Feed, Schedule, Leagues, Tourneys, Chats, Roster, More (7 items)

## Public Pages (No Auth Required)
- `/public/tournament/[id]` - Spectator Hub (Bracket, Leaderboard, Teams)
- `/public/league/[id]` - League Hub (Standings, Results, Teams)

## What's Been Implemented

### Sessions 1-5 (Foundation)
- Cloned v2, fixed errors, built club extensions, demo login fix, family page, squad selector

### Session 6 - Sidebar + League Fix + Elite Tournaments
- Sidebar rewritten (flat nav, 2 sections)
- League creation fixed (inline dialog)
- Elite Tournament amber/gold differentiation

### Session 7 - Public Shareable Pages
- Public Tournament + League pages
- Share URL banners with Copy/Open buttons
- Firestore rules updated for public reads

### Session 8 - Schedule Generator, Waivers, Mobile Nav, Family in Settings
- **Schedule Generator in League Detail**: New "Scheduler" tab in league registration page. Configurable: Format, Match Length, Games Per Day (per facility), Max Games Per Team, Day Start Time, Break Between Games. Auto-generates round-robin or elimination schedules with timed slots.
- **Elite Tournament Compliance + Roster Tabs**: Elite tournaments (isElite=true) get two additional amber-styled tabs: "Roster" (team overview, platform vs external) and "Compliance" (Individual Participant Waiver toggle, waiver text editor, Public Signature Portal URL, Official Squad Agreements status per team).
- **Mobile Bottom Navigation**: 7-item bottom nav (Feed, Schedule, Leagues, Tourneys, Chats, Roster, More) with red active indicator, only visible on mobile (md:hidden).
- **Family in Settings**: Blue "Household" card in Settings page with "Family Management" title, child count, and "Get Started"/"View Family" button linking to /family.
- All tested via testing agent - 100% pass rate

## Pending User Actions
1. **Redeploy Firestore Rules**: Updated rules allow public reads for tournaments/leagues
2. **RevenueCat Key**: Add to `.env.local`

## Prioritized Backlog

### P1 (Next)
- Mobile responsive improvements for all pages
- Push notifications
- Email integration for broadcasts

### P2 (Backlog)
- Real file upload for documents
- Advanced analytics (cross-team for club managers)
- Player stats tracking
- Public waiver signing page for tournaments
