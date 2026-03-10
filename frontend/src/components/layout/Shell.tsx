
"use client";

import React, { memo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutGrid,
  CalendarDays, 
  MessageCircle, 
  Users2, 
  FolderClosed, 
  ChevronDown,
  Trophy,
  Bell,
  Lock,
  Dumbbell,
  Building2,
  Shield,
  Zap,
  HandHelping,
  PiggyBank,
  CreditCard,
  Plus,
  UserCircle,
  Megaphone,
  BookOpen,
  Swords,
  Settings2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useTeam } from '@/components/providers/team-provider';
import { CreateAlertButton, AlertsHistoryDialog } from '@/components/layout/AlertOverlay';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent
} from "@/components/ui/sidebar";
import BrandLogo from '@/components/BrandLogo';
import { ScrollArea } from '@/components/ui/scroll-area';

const NavItem = memo(({ href, icon: Icon, label, isActive, isLocked }: { href: string; icon: any; label: string; isActive: boolean; isLocked?: boolean }) => (
  <SidebarMenuItem>
    <SidebarMenuButton 
      asChild 
      isActive={isActive}
      className={cn(
        "h-11 px-4 rounded-xl transition-all font-black text-[11px] uppercase tracking-[0.15em]",
        isActive 
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90" 
          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
      )}
    >
      <Link href={href} className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3.5">
          <Icon className={cn("h-[18px] w-[18px]", isActive ? "stroke-[2.5px]" : "stroke-[1.8px]")} />
          <span>{label}</span>
        </div>
        {isLocked && <Lock className="h-3 w-3 opacity-40" />}
      </Link>
    </SidebarMenuButton>
  </SidebarMenuItem>
));
NavItem.displayName = "NavItem";

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    activeTeam, setActiveTeam, teams, user, isPro, isStaff, hasFeature, proQuotaStatus
  } = useTeam();

  const canAddProTeam = proQuotaStatus.remaining > 0;

  // Page title from pathname
  const pageTitle = (() => {
    const seg = pathname.split('/').filter(Boolean)[0] || 'feed';
    const map: Record<string, string> = {
      feed: 'Live Feed', events: 'Schedule', leagues: 'League Hub', games: 'Scorekeeping',
      drills: 'Playbook', club: 'Pro Tools', tournament: 'Tournaments', roster: 'Roster',
      chats: 'Team Chat', files: 'Library', fundraising: 'Fundraising', volunteers: 'Volunteer',
      settings: 'Settings', family: 'Family', pricing: 'Pricing',
    };
    return map[seg] || seg.charAt(0).toUpperCase() + seg.slice(1);
  })();

  return (
    <SidebarProvider>
      <div className="flex flex-col min-h-screen w-full bg-background selection:bg-primary/20">
        <div className="flex flex-1 overflow-hidden">
          <Sidebar collapsible="none" className="hidden md:flex border-r bg-muted/20 w-[260px] shrink-0 sticky top-0 h-screen">
            {/* ─── Logo ─── */}
            <SidebarHeader className="px-6 pt-6 pb-2">
              <div className="flex flex-col mb-6 px-1">
                <BrandLogo variant="light-background" className="h-10 w-44 justify-start -ml-2" priority />
                <div className="flex items-center gap-2.5 mt-1 ml-0.5">
                  <div className="h-[2px] w-5 bg-primary rounded-full" />
                  <p className="text-[9px] font-extrabold text-primary uppercase tracking-[0.25em] whitespace-nowrap">Coordination Hub</p>
                </div>
              </div>

              {/* ─── Tactical Switcher ─── */}
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 mb-2 px-1">Tactical Switcher</p>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-between h-14 px-3 border-muted-foreground/10 bg-background/50 hover:bg-white rounded-2xl shadow-sm group">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9 rounded-xl border-2 border-background shadow-md shrink-0">
                          <AvatarImage src={activeTeam?.teamLogoUrl} className="object-cover" />
                          <AvatarFallback className="hero-gradient text-white font-black text-xs">{activeTeam?.name?.[0] || 'T'}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col items-start min-w-0 text-left">
                          <span className="font-extrabold text-sm tracking-tight truncate w-28">{activeTeam?.name || 'Select Squad'}</span>
                          <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">{activeTeam?.sport || 'Multi-Sport'}</span>
                        </div>
                      </div>
                      <ChevronDown className="h-4 w-4 opacity-40 group-data-[state=open]:rotate-180 transition-transform" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="p-2 w-64 rounded-2xl shadow-2xl">
                    <ScrollArea className="max-h-[300px]">
                      {teams.map((team) => (
                        <DropdownMenuItem key={team.id} onClick={() => setActiveTeam(team)} className={cn("flex items-center justify-between p-3 cursor-pointer rounded-xl transition-all mb-1", activeTeam?.id === team.id ? "bg-primary/5 ring-1 ring-primary/20" : "hover:bg-muted")}>
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar className="h-8 w-8 rounded-lg border shadow-sm"><AvatarImage src={team.teamLogoUrl} className="object-cover" /><AvatarFallback className="bg-muted font-black text-[9px]">{team.name[0]}</AvatarFallback></Avatar>
                            <div className="flex flex-col min-w-0"><span className="font-black text-xs truncate leading-tight">{team.name}</span><span className="text-[8px] font-bold text-muted-foreground uppercase">{team.sport}</span></div>
                          </div>
                          {team.isPro && <Badge className="bg-amber-500 text-white border-none font-black text-[7px] h-4 px-1">PRO</Badge>}
                        </DropdownMenuItem>
                      ))}
                    </ScrollArea>
                    <DropdownMenuSeparator className="my-1.5" />
                    {activeTeam && (
                      <DropdownMenuItem onClick={() => router.push('/settings')} className="flex items-center gap-3 p-2.5 cursor-pointer rounded-xl hover:bg-muted" data-testid="squad-profile-btn">
                        <UserCircle className="h-4 w-4 text-muted-foreground" /><span className="font-bold text-xs">Squad Profile</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => router.push('/teams/new')} className="flex items-center gap-3 p-2.5 cursor-pointer rounded-xl hover:bg-muted" data-testid="create-starter-btn">
                      <Plus className="h-4 w-4 text-muted-foreground" /><span className="font-bold text-xs">Create Starter Team</span>
                    </DropdownMenuItem>
                    {canAddProTeam && (
                      <DropdownMenuItem onClick={() => router.push('/teams/new?plan=pro')} className="flex items-center gap-3 p-2.5 cursor-pointer rounded-xl hover:bg-primary/5" data-testid="create-pro-btn">
                        <Zap className="h-4 w-4 text-primary" /><span className="font-bold text-xs text-primary">Create Pro Team</span>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </SidebarHeader>

            {/* ─── Navigation ─── */}
            <SidebarContent className="px-4 pt-2">
              <ScrollArea className="h-full pr-1">
                <SidebarGroup>
                  <SidebarGroupLabel className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground/50 mb-1">Squad Operations</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu className="space-y-0.5">
                      <NavItem href="/feed" icon={LayoutGrid} label="Feed" isActive={pathname === '/feed'} />
                      <NavItem href="/events" icon={CalendarDays} label="Schedule" isActive={pathname === '/events'} />
                      <NavItem href="/leagues" icon={Shield} label="Leagues" isActive={pathname.startsWith('/leagues')} isLocked={!isPro && isStaff} />
                      <NavItem href="/tournament" icon={Swords} label="Tournaments" isActive={pathname.startsWith('/tournament')} isLocked={!isPro && isStaff} />
                      <NavItem href="/games" icon={Trophy} label="Scorekeeping" isActive={pathname === '/games'} />
                      <NavItem href="/drills" icon={Dumbbell} label="Playbook" isActive={pathname === '/drills'} />
                      <NavItem href="/club/facilities" icon={Building2} label="Facilities" isActive={pathname === '/club/facilities'} />
                      <NavItem href="/volunteers" icon={HandHelping} label="Volunteer" isActive={pathname === '/volunteers'} />
                      <NavItem href="/fundraising" icon={PiggyBank} label="Fundraising" isActive={pathname === '/fundraising'} />
                      <NavItem href="/chats" icon={MessageCircle} label="Chats" isActive={pathname === '/chats'} />
                      <NavItem href="/roster" icon={Users2} label="Roster" isActive={pathname === '/roster'} />
                      <NavItem href="/files" icon={FolderClosed} label="Library" isActive={pathname === '/files'} />
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup className="mt-6">
                  <SidebarGroupLabel className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground/50 mb-1">Resources</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu className="space-y-0.5">
                      <NavItem href="/club/documents" icon={BookOpen} label="Tactical Manual" isActive={pathname === '/club/documents'} />
                      <NavItem href="/pricing" icon={CreditCard} label="Pricing & Plans" isActive={pathname === '/pricing'} />
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </ScrollArea>
            </SidebarContent>

            {/* ─── Footer ─── */}
            <SidebarFooter className="p-4 border-t">
              <Link href="/settings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group">
                <Avatar className="h-9 w-9 border-2 border-muted shadow-sm">
                  <AvatarImage src={user?.avatar} />
                  <AvatarFallback className="font-black text-[10px] bg-black text-white">{user?.name?.[0] || '?'}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-extrabold truncate leading-tight">{user?.name || 'User'}</span>
                  <span className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground">Account Settings</span>
                </div>
              </Link>
            </SidebarFooter>
          </Sidebar>

          {/* ─── Main Content ─── */}
          <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden bg-background">
            <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b h-16 md:h-20 flex items-center px-4 md:px-10 justify-between shrink-0">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex flex-col min-w-0">
                  <h2 className="text-xl lg:text-2xl font-black tracking-tighter uppercase truncate">{pageTitle}</h2>
                  <p className="text-[9px] lg:text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em] ml-0.5 truncate">The Squad Hub &bull; {activeTeam?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CreateAlertButton />
                <AlertsHistoryDialog>
                  <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl relative" data-testid="alerts-bell">
                    <Bell className="h-5 w-5" />
                  </Button>
                </AlertsHistoryDialog>
                <Link href="/settings">
                  <Avatar className="h-8 w-8 md:h-10 md:w-10 border-2 border-background shadow-md">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback className="font-black text-[10px]">{user?.name?.[0] || '?'}</AvatarFallback>
                  </Avatar>
                </Link>
              </div>
            </header>
            <main className="flex-1 pb-36 md:pb-12 pt-4 md:pt-6 px-4 md:px-10 max-w-7xl mx-auto w-full overflow-y-auto custom-scrollbar">
              {children}
            </main>
          </div>
        </div>

        {/* ─── Mobile Bottom Nav ─── */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-t shadow-[0_-4px_24px_rgba(0,0,0,0.06)] safe-area-bottom" data-testid="mobile-nav">
          <div className="flex items-center justify-around px-1 py-2">
            {[
              { href: '/feed', icon: LayoutGrid, label: 'Feed' },
              { href: '/events', icon: CalendarDays, label: 'Schedule' },
              { href: '/leagues', icon: Shield, label: 'Leagues' },
              { href: '/tournament', icon: Swords, label: 'Tourneys' },
              { href: '/chats', icon: MessageCircle, label: 'Chats' },
              { href: '/roster', icon: Users2, label: 'Roster' },
              { href: '/settings', icon: Settings2, label: 'More' },
            ].map(({ href, icon: Icon, label }) => {
              const isActive = href === '/settings' ? pathname === '/settings' : pathname.startsWith(href);
              return (
                <Link key={href} href={href} className={cn("flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all min-w-[48px]", isActive ? "text-primary" : "text-muted-foreground")}>
                  <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
                  <span className={cn("text-[8px] font-black uppercase tracking-wider", isActive ? "text-primary" : "text-muted-foreground/70")}>{label}</span>
                  {isActive && <div className="h-0.5 w-4 bg-primary rounded-full mt-0.5" />}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </SidebarProvider>
  );
}
