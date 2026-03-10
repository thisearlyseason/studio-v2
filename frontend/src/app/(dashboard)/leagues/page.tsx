"use client";

import React, { useState, useMemo } from 'react';
import { useTeam, League, Member } from '@/components/providers/team-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, Plus, Trophy, Lock, Users, Search, ChevronRight, Globe, Loader2, TrendingUp, Eye, Target
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, addDoc } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';

function RosterScoutTool({ teamId, teamName }: { teamId: string, teamName: string }) {
  const db = useFirestore();
  const scoutQuery = useMemoFirebase(() => {
    if (!db || !teamId) return null;
    return query(collection(db, 'teams', teamId, 'members'), orderBy('name', 'asc'));
  }, [db, teamId]);
  const { data: roster, isLoading } = useCollection<Member>(scoutQuery);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase tracking-widest text-primary hover:bg-primary/5">
          <Eye className="h-3 w-3 mr-1.5" /> Scout Roster
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[2.5rem] sm:max-w-md border-none shadow-2xl overflow-hidden p-0">
        <div className="h-2 bg-primary w-full" />
        <div className="p-8">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">{teamName}</DialogTitle>
            <DialogDescription className="font-bold text-primary uppercase text-[10px] tracking-widest">Tactical Roster Audit</DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-72 mt-6 bg-muted/30 rounded-2xl p-4 border-2 border-dashed">
            {isLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary opacity-20" /></div>
            ) : roster && roster.length > 0 ? (
              <div className="space-y-2">
                {roster.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-3 bg-white rounded-xl border shadow-sm">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 rounded-lg border shadow-inner"><AvatarFallback className="font-black text-[10px] bg-muted">{m.name[0]}</AvatarFallback></Avatar>
                      <div className="min-w-0">
                        <p className="text-xs font-black uppercase truncate leading-none mb-1">{m.name}</p>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-tighter">{m.position}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[8px] h-4 font-black border-primary/20 text-primary">#{m.jersey || '??'}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 opacity-30"><Users className="h-8 w-8 mx-auto mb-2" /><p className="text-[10px] font-black uppercase">No personnel detected</p></div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function LeagueHubPage() {
  const { isLeagueManager, purchasePro, user, teams, isPro } = useTeam();
  const db = useFirestore();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Create league form state
  const [newName, setNewName] = useState('');
  const [newSport, setNewSport] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newIsPublic, setNewIsPublic] = useState(true);
  const [newWaiverEnabled, setNewWaiverEnabled] = useState(false);
  const [newWaiverText, setNewWaiverText] = useState('');

  const leaguesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'leagues'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: rawLeagues, isLoading } = useCollection<League>(leaguesQuery);
  const allLeagues = useMemo(() => rawLeagues || [], [rawLeagues]);

  const myManagedLeagues = useMemo(() =>
    allLeagues.filter(l => l.creatorId === user?.id),
    [allLeagues, user?.id]);

  const availableLeagues = useMemo(() =>
    allLeagues.filter(l => l.creatorId !== user?.id && (l.isPublic || l.status === 'active')),
    [allLeagues, user?.id]);

  const filteredManaged = useMemo(() =>
    myManagedLeagues.filter(l => l.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [myManagedLeagues, searchTerm]);

  const handleCreateLeague = async () => {
    if (!newName.trim() || !db || !user?.id) return;
    setIsCreating(true);
    try {
      await addDoc(collection(db, 'leagues'), {
        name: newName.trim(),
        sport: newSport || 'Multi-Sport',
        startDate: newStartDate || null,
        endDate: newEndDate || null,
        location: newLocation || null,
        description: newDescription || null,
        isPublic: newIsPublic,
        waiverEnabled: newWaiverEnabled,
        waiverText: newWaiverText || null,
        creatorId: user.id,
        createdAt: new Date().toISOString(),
        status: 'active',
        teams: {},
        matches: [],
      });
      toast({ title: "League Created", description: `${newName} is now live.` });
      setNewName(''); setNewSport(''); setNewStartDate(''); setNewEndDate('');
      setNewLocation(''); setNewDescription(''); setNewWaiverEnabled(false); setNewWaiverText('');
      setIsCreateOpen(false);
    } catch (err) {
      console.error('League creation error:', err);
      toast({ title: "Creation Failed", description: "Check your permissions and try again.", variant: "destructive" });
    } finally {
      setIsCreating(false);
    }
  };

  if (!isPro) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-8 animate-in fade-in duration-700">
        <div className="relative">
          <div className="bg-primary/10 p-10 rounded-[3rem] ring-4 ring-primary/5"><Shield className="h-20 w-20 text-primary" /></div>
          <div className="absolute -top-4 -right-4 bg-black text-white p-3 rounded-full shadow-lg border-4 border-background"><Lock className="h-6 w-6" /></div>
        </div>
        <div className="space-y-4 max-w-md mx-auto">
          <h1 className="text-4xl font-black uppercase tracking-tight leading-none">League Hub Locked</h1>
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs leading-relaxed">League standings and multi-squad coordination require a Pro subscription.</p>
        </div>
        <Button onClick={purchasePro} className="h-14 px-10 rounded-2xl font-black uppercase shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform">Upgrade to Pro</Button>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Competitive Ledger</Badge>
          <h1 data-testid="leagues-heading" className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Leagues</h1>
          <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Official Leaderboards & Coordination</p>
        </div>
        <Button data-testid="start-league-btn" onClick={() => setIsCreateOpen(true)} className="h-14 px-10 rounded-2xl font-black uppercase text-sm shadow-xl shadow-primary/20 active:scale-95 transition-all bg-primary text-white">
          <Plus className="h-5 w-5 mr-2" /> Start New League
        </Button>
      </div>

      {/* Managed Leagues */}
      {myManagedLeagues.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Your Managed Hubs</h2>
            <Badge variant="outline" className="text-[8px] font-black border-primary/20 text-primary">{myManagedLeagues.length} TOTAL</Badge>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {filteredManaged.map((league) => (
              <Card key={league.id} className="rounded-[2.5rem] border-none shadow-xl overflow-hidden bg-white ring-1 ring-black/5 hover:ring-primary/20 transition-all group">
                <CardContent className="p-8 flex items-center justify-between cursor-pointer" onClick={() => router.push(`/leagues/registration/${league.id}`)}>
                  <div className="flex items-center gap-6">
                    <div className="bg-primary/10 p-4 rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                      <Shield className="h-8 w-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{league.name}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{league.sport}</span>
                        <Badge variant="secondary" className="h-5 text-[8px] font-black px-2 shadow-sm">{Object.keys(league.teams || {}).length} ENROLLED</Badge>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-6 w-6 text-muted-foreground opacity-20 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
                </CardContent>
                <div className="px-8 pb-6 border-t pt-4 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-[9px] font-bold text-muted-foreground">
                    <Globe className="h-3.5 w-3.5" /> Public Hub URL
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl font-black text-[9px] uppercase h-8 px-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigator.clipboard.writeText(`${window.location.origin}/public/league/${league.id}`);
                        toast({ title: "Copied!", description: "Public league URL copied" });
                      }}
                    >
                      <Globe className="h-3 w-3 mr-1" /> Copy Link
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-xl font-black text-[9px] uppercase h-8 px-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`/public/league/${league.id}`, '_blank');
                      }}
                    >
                      Open
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {!isLoading && myManagedLeagues.length === 0 && availableLeagues.length === 0 && (
        <div className="text-center py-20 bg-muted/10 rounded-[3rem] border-2 border-dashed space-y-6 max-w-lg mx-auto">
          <div className="bg-muted/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <Trophy className="h-10 w-10 text-muted-foreground/30" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tight">Competitive Desert</h2>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-relaxed max-w-sm mx-auto">Your squad hasn't joined a league yet. Start your own or accept a challenge to enter the standings.</p>
          </div>
          <div className="flex justify-center gap-3">
            <Button data-testid="create-hub-league-btn" onClick={() => setIsCreateOpen(true)} className="h-12 px-8 rounded-xl font-black uppercase text-xs bg-primary text-white">Create Hub League</Button>
            <Button variant="outline" className="h-12 px-8 rounded-xl font-black uppercase text-xs relative" disabled>
              Browse Public Leagues
              <Badge className="absolute -top-2 -right-2 bg-amber-400 text-black border-none text-[7px] font-black">Coming Soon</Badge>
            </Button>
          </div>
        </div>
      )}

      {/* Available Leagues */}
      {availableLeagues.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground px-2">Public Leagues</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {availableLeagues.map((league) => (
              <Card key={league.id} className="rounded-[2rem] border-none shadow-lg bg-white overflow-hidden ring-1 ring-black/5 group hover:shadow-xl transition-all">
                <div className="h-1.5 w-full bg-muted group-hover:bg-primary transition-colors" />
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-primary/20 text-primary">{league.sport}</Badge>
                    <Badge className="bg-black text-white h-5 text-[8px] font-black uppercase">{league.status || 'Active'}</Badge>
                  </div>
                  <h4 className="text-xl font-black uppercase tracking-tight truncate">{league.name}</h4>
                  <Button variant="ghost" className="w-full h-10 rounded-xl font-black uppercase text-[10px] tracking-widest border-2 hover:bg-primary hover:text-white transition-all" onClick={() => router.push(`/register/league/${league.id}`)}>
                    Enter Enrollment Portal
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {isLoading && <div className="py-20 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>}

      {/* Create League Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-2xl rounded-[2.5rem] border-none shadow-2xl overflow-hidden p-0 max-h-[90vh] overflow-y-auto">
          <div className="h-2 bg-primary w-full" />
          <div className="p-8 space-y-8">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">Launch Elite Hub</DialogTitle>
              <DialogDescription className="font-bold text-primary uppercase tracking-widest text-[10px]">Create a new league coordination hub</DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left column - League details */}
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Event Title</Label>
                  <Input data-testid="league-name-input" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Spring Championship" className="h-12 rounded-xl font-bold border-2 border-black/80 focus-visible:ring-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Start Date</Label>
                    <Input type="date" value={newStartDate} onChange={e => setNewStartDate(e.target.value)} className="h-12 rounded-xl font-bold border-2" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">End Date</Label>
                    <Input type="date" value={newEndDate} onChange={e => setNewEndDate(e.target.value)} className="h-12 rounded-xl font-bold border-2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Location</Label>
                  <Input value={newLocation} onChange={e => setNewLocation(e.target.value)} placeholder="Venue or Address" className="h-12 rounded-xl font-bold border-2" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">General Description</Label>
                  <Textarea value={newDescription} onChange={e => setNewDescription(e.target.value)} placeholder="League rules, age groups, etc." className="rounded-xl border-2 min-h-[100px] font-medium" />
                </div>
              </div>

              {/* Right column - Compliance */}
              <div className="space-y-5">
                <Card className="rounded-2xl border-2 border-dashed border-muted overflow-hidden">
                  <CardHeader className="p-5 pb-3">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-primary" />
                      <CardTitle className="text-sm font-black uppercase tracking-wider">Compliance Setup</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-5 pt-0 space-y-5">
                    <div className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border-2 border-dashed">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest">Individual Waiver</p>
                        <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Require signatures from all squad members</p>
                      </div>
                      <Switch checked={newWaiverEnabled} onCheckedChange={setNewWaiverEnabled} />
                    </div>
                    {newWaiverEnabled && (
                      <div className="p-4 bg-primary/5 rounded-xl border-2 border-dashed border-primary/20 space-y-3">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-primary" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary">Guest Squad Agreement</p>
                        </div>
                        <p className="text-[8px] text-primary/60 font-bold uppercase tracking-widest">This text appears on the public signature portal for participating teams.</p>
                        <Textarea value={newWaiverText} onChange={e => setNewWaiverText(e.target.value)} placeholder="Terms for participating squads (Liability, sportsmanship, etc)..." className="rounded-xl border-2 min-h-[80px] font-medium" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            <Button data-testid="publish-league-btn" className="w-full h-16 rounded-2xl text-lg font-black uppercase shadow-xl bg-primary text-white hover:bg-primary/90" onClick={handleCreateLeague} disabled={isCreating || !newName.trim()}>
              {isCreating ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
              Publish Event Hub
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
