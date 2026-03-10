"use client";

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTeam } from '@/components/providers/team-provider';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Plus, ArrowLeft, Users, Calendar, Play, CheckCircle2, Loader2, Import, Clock, MapPin, ChevronRight, Share2, Copy, Globe, Link2, Shield } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

type Match = {
  id: string;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  round: number;
  isCompleted: boolean;
  startTime?: string;
  date?: string;
  fieldId?: string;
};

function BracketMatch({ match, onScore }: { match: Match; onScore: (m: Match) => void }) {
  const winner = match.isCompleted ? (match.scoreA > match.scoreB ? match.teamA : match.scoreB > match.scoreA ? match.teamB : null) : null;
  return (
    <div
      className={cn(
        "rounded-2xl border-2 overflow-hidden shadow-sm min-w-[220px] cursor-pointer hover:border-primary/40 transition-all group",
        match.isCompleted ? "border-green-500/30 bg-green-50/30" : "border-muted bg-white"
      )}
      onClick={() => onScore(match)}
      data-testid={`match-${match.id}`}
    >
      {match.date && (
        <div className="px-3 py-1.5 bg-muted/30 border-b flex items-center gap-2 text-[8px] font-bold text-muted-foreground uppercase tracking-widest">
          <Clock className="h-2.5 w-2.5" /> {match.date} {match.startTime && `at ${match.startTime}`}
        </div>
      )}
      {[{ name: match.teamA, score: match.scoreA, isWinner: winner === match.teamA },
        { name: match.teamB, score: match.scoreB, isWinner: winner === match.teamB }
      ].map((t, i) => (
        <div key={i} className={cn("flex items-center justify-between px-4 py-3", i === 0 && "border-b")}>
          <span className={cn("font-black text-xs uppercase tracking-tight truncate max-w-[140px]", t.isWinner && "text-green-600")}>{t.name || 'TBD'}</span>
          <span className={cn("font-black text-lg w-8 text-right", t.isWinner && "text-green-600")}>{match.isCompleted ? t.score : '-'}</span>
        </div>
      ))}
    </div>
  );
}

export default function TournamentDetailPage() {
  const { tourneyId } = useParams<{ tourneyId: string }>();
  const router = useRouter();
  const { user, teams: userTeams } = useTeam();
  const db = useFirestore();

  const tourneyRef = useMemoFirebase(() => db ? doc(db, 'tournaments', tourneyId) : null, [db, tourneyId]);
  const { data: tournament, isLoading } = useDoc<any>(tourneyRef);

  const [isAddTeamOpen, setIsAddTeamOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [scoringMatch, setScoringMatch] = useState<Match | null>(null);
  const [scoreA, setScoreA] = useState('0');
  const [scoreB, setScoreB] = useState('0');
  const [isSaving, setIsSaving] = useState(false);
  const [selectedImportTeams, setSelectedImportTeams] = useState<string[]>([]);

  const matches: Match[] = useMemo(() => tournament?.matches || [], [tournament]);
  const teams: string[] = useMemo(() => tournament?.teams || [], [tournament]);

  const roundGroups = useMemo(() => {
    const groups: Record<number, Match[]> = {};
    matches.forEach(m => {
      if (!groups[m.round]) groups[m.round] = [];
      groups[m.round].push(m);
    });
    return groups;
  }, [matches]);

  const standings = useMemo(() => {
    const table: Record<string, { w: number; l: number; d: number; pts: number; gf: number; ga: number }> = {};
    teams.forEach(t => (table[t] = { w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0 }));
    matches.filter(m => m.isCompleted).forEach(m => {
      if (!table[m.teamA]) table[m.teamA] = { w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0 };
      if (!table[m.teamB]) table[m.teamB] = { w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0 };
      table[m.teamA].gf += m.scoreA; table[m.teamA].ga += m.scoreB;
      table[m.teamB].gf += m.scoreB; table[m.teamB].ga += m.scoreA;
      if (m.scoreA > m.scoreB) { table[m.teamA].w++; table[m.teamB].l++; table[m.teamA].pts += 3; }
      else if (m.scoreB > m.scoreA) { table[m.teamB].w++; table[m.teamA].l++; table[m.teamB].pts += 3; }
      else { table[m.teamA].d++; table[m.teamB].d++; table[m.teamA].pts++; table[m.teamB].pts++; }
    });
    return Object.entries(table).map(([name, s]) => ({ name, ...s })).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga));
  }, [matches, teams]);

  const handleAddTeam = async () => {
    if (!newTeamName.trim() || !db) return;
    const updated = [...teams, newTeamName.trim()];
    await updateDoc(doc(db, 'tournaments', tourneyId), { teams: updated });
    setNewTeamName('');
    setIsAddTeamOpen(false);
    toast({ title: "Team Added", description: `${newTeamName} joined the tournament.` });
  };

  const handleImportTeams = async () => {
    if (!db || selectedImportTeams.length === 0) return;
    const newNames = selectedImportTeams.filter(n => !teams.includes(n));
    if (newNames.length === 0) {
      toast({ title: "Already Added", description: "These teams are already in the tournament." }); return;
    }
    const updated = [...teams, ...newNames];
    await updateDoc(doc(db, 'tournaments', tourneyId), { teams: updated });
    setSelectedImportTeams([]);
    setIsImportOpen(false);
    toast({ title: "Teams Imported", description: `${newNames.length} team(s) added from your squads.` });
  };

  const generateBracket = async () => {
    if (!db || teams.length < 2) return;
    setIsSaving(true);
    const newMatches: Match[] = [];
    const fmt = tournament?.format;

    if (fmt === 'round_robin') {
      const list = teams.length % 2 === 0 ? [...teams] : [...teams, 'BYE'];
      const rounds = list.length - 1;
      for (let r = 0; r < rounds; r++) {
        for (let i = 0; i < list.length / 2; i++) {
          const a = list[i], b = list[list.length - 1 - i];
          if (a === 'BYE' || b === 'BYE') continue;
          newMatches.push({ id: `m_${r}_${i}`, teamA: a, teamB: b, scoreA: 0, scoreB: 0, round: r + 1, isCompleted: false });
        }
        list.splice(1, 0, list.pop()!);
      }
    } else {
      // single/double elim: seed bracket with multiple rounds
      let seeds = [...teams];
      while (seeds.length < Math.pow(2, Math.ceil(Math.log2(seeds.length)))) seeds.push('BYE');
      const totalRounds = Math.ceil(Math.log2(seeds.length));

      // Round 1
      for (let i = 0; i < seeds.length / 2; i++) {
        const a = seeds[i * 2], b = seeds[i * 2 + 1];
        if (a !== 'BYE' && b !== 'BYE') {
          newMatches.push({ id: `m_1_${i}`, teamA: a, teamB: b, scoreA: 0, scoreB: 0, round: 1, isCompleted: false });
        } else if (a !== 'BYE') {
          // Auto-advance: create completed match
          newMatches.push({ id: `m_1_${i}`, teamA: a, teamB: 'BYE', scoreA: 1, scoreB: 0, round: 1, isCompleted: true });
        }
      }

      // Create placeholder matches for subsequent rounds
      let matchesPerRound = seeds.length / 4;
      for (let r = 2; r <= totalRounds; r++) {
        for (let i = 0; i < matchesPerRound; i++) {
          newMatches.push({ id: `m_${r}_${i}`, teamA: 'TBD', teamB: 'TBD', scoreA: 0, scoreB: 0, round: r, isCompleted: false });
        }
        matchesPerRound = Math.max(1, Math.floor(matchesPerRound / 2));
      }
    }
    await updateDoc(doc(db, 'tournaments', tourneyId), { matches: newMatches, status: 'active' });
    setIsSaving(false);
    toast({ title: "Bracket Generated!", description: `${newMatches.length} matches scheduled.` });
  };

  // Auto-advance: propagate winners to the next round
  const advanceWinner = (allMatches: Match[], completedMatch: Match): Match[] => {
    const fmt = tournament?.format;
    if (fmt === 'round_robin') return allMatches;

    const winner = completedMatch.scoreA > completedMatch.scoreB ? completedMatch.teamA : completedMatch.teamB;
    const matchIdx = allMatches.findIndex(m => m.round === completedMatch.round && m.id === completedMatch.id);
    if (matchIdx === -1) return allMatches;

    // Find the index within the round
    const roundMatches = allMatches.filter(m => m.round === completedMatch.round);
    const posInRound = roundMatches.findIndex(m => m.id === completedMatch.id);
    const nextRound = completedMatch.round + 1;
    const nextMatchIdx = Math.floor(posInRound / 2);
    const isTopSlot = posInRound % 2 === 0;

    const nextRoundMatches = allMatches.filter(m => m.round === nextRound);
    if (nextMatchIdx < nextRoundMatches.length) {
      const nextMatch = nextRoundMatches[nextMatchIdx];
      return allMatches.map(m => {
        if (m.id === nextMatch.id) {
          return { ...m, [isTopSlot ? 'teamA' : 'teamB']: winner };
        }
        return m;
      });
    }
    return allMatches;
  };

  const handleSaveScore = async () => {
    if (!scoringMatch || !db) return;
    setIsSaving(true);
    let updatedMatches = matches.map(m =>
      m.id === scoringMatch.id
        ? { ...m, scoreA: parseInt(scoreA) || 0, scoreB: parseInt(scoreB) || 0, isCompleted: true }
        : m
    );
    // Auto-advance winner in elimination brackets
    const completedMatch = updatedMatches.find(m => m.id === scoringMatch.id)!;
    updatedMatches = advanceWinner(updatedMatches, completedMatch);

    // Check if tournament is complete
    const allCompleted = updatedMatches.every(m => m.isCompleted || m.teamA === 'TBD' || m.teamB === 'TBD');
    const finalMatch = updatedMatches.filter(m => m.round === Math.max(...updatedMatches.map(x => x.round)));
    const isComplete = finalMatch.every(m => m.isCompleted);

    await updateDoc(doc(db, 'tournaments', tourneyId), {
      matches: updatedMatches,
      ...(isComplete ? { status: 'completed' } : {})
    });
    setScoringMatch(null);
    setIsSaving(false);
    toast({ title: isComplete ? "Tournament Complete!" : "Score Saved" });
  };

  const importableTeams = useMemo(() =>
    userTeams.filter(t => !teams.includes(t.name)).map(t => t.name),
    [userTeams, teams]
  );

  if (isLoading) return (
    <div className="flex items-center justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
  );

  if (!tournament) return (
    <div className="py-24 text-center space-y-4">
      <Trophy className="h-12 w-12 mx-auto opacity-20" />
      <p className="font-black uppercase">Tournament not found</p>
      <Button onClick={() => router.push('/tournament')}>Back to Tournaments</Button>
    </div>
  );

  const completedCount = matches.filter(m => m.isCompleted).length;
  const roundNames = (r: number) => {
    const totalRounds = Math.max(...matches.map(m => m.round));
    if (r === totalRounds && tournament.format !== 'round_robin') return 'Final';
    if (r === totalRounds - 1 && tournament.format !== 'round_robin') return 'Semifinal';
    return `Round ${r}`;
  };

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-2xl" onClick={() => router.push('/tournament')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-3">
            <Badge className="bg-primary/10 text-primary border-none font-black uppercase text-[9px] h-6 px-3">{tournament.format?.replace('_', ' ')}</Badge>
            <Badge className={cn("border-none font-black text-[9px] h-6 px-3", tournament.status === 'active' ? "bg-green-500 text-white" : tournament.status === 'completed' ? "bg-black text-white" : "bg-muted text-muted-foreground")}>{tournament.status}</Badge>
          </div>
          <h1 data-testid="tournament-name" className="text-4xl font-black uppercase tracking-tighter">{tournament.name}</h1>
        </div>
        <div className="flex gap-3">
          {importableTeams.length > 0 && (
            <Button variant="outline" className="rounded-2xl font-black uppercase text-xs h-12 px-6" onClick={() => setIsImportOpen(true)} data-testid="import-teams-btn">
              <Import className="h-4 w-4 mr-2" /> Import
            </Button>
          )}
          <Button variant="outline" className="rounded-2xl font-black uppercase text-xs h-12 px-6" onClick={() => setIsAddTeamOpen(true)} data-testid="add-team-btn">
            <Plus className="h-4 w-4 mr-2" /> Add Team
          </Button>
          {matches.length === 0 && teams.length >= 2 && (
            <Button className="rounded-2xl font-black uppercase text-xs h-12 px-6 shadow-xl shadow-primary/20" onClick={generateBracket} disabled={isSaving} data-testid="generate-bracket-btn">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Play className="h-4 w-4 mr-2" />}
              Generate Bracket
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Teams', value: teams.length, icon: Users },
          { label: 'Matches', value: matches.length, icon: Calendar },
          { label: 'Completed', value: completedCount, icon: CheckCircle2 },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="rounded-[2rem] border-none shadow-sm ring-1 ring-black/5">
            <CardContent className="p-6 flex items-center gap-4">
              <Icon className="h-8 w-8 text-primary opacity-30" />
              <div><p className="text-3xl font-black">{value}</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Share URL banner */}
      <Card className={cn("rounded-2xl border-none shadow-md overflow-hidden", tournament.isElite ? "bg-gradient-to-r from-amber-50 to-amber-100/50 ring-1 ring-amber-400/30" : "bg-primary/5 ring-1 ring-primary/20")}>
        <CardContent className="p-5 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Globe className={cn("h-5 w-5", tournament.isElite ? "text-amber-600" : "text-primary")} />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest">Public Spectator Hub</p>
              <p className="text-[9px] text-muted-foreground font-bold">Share this link with spectators, parents, and fans</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <code className="bg-white px-3 py-2 rounded-lg text-[10px] font-bold border shadow-inner truncate max-w-[200px] md:max-w-sm">
              {typeof window !== 'undefined' ? `${window.location.origin}/public/tournament/${tourneyId}` : `/public/tournament/${tourneyId}`}
            </code>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl font-black text-[9px] uppercase h-9 px-4"
              data-testid="copy-public-url"
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/public/tournament/${tourneyId}`);
                toast({ title: "Copied!", description: "Public URL copied to clipboard" });
              }}
            >
              <Copy className="h-3 w-3 mr-1.5" /> Copy
            </Button>
            <Button
              size="sm"
              className={cn("rounded-xl font-black text-[9px] uppercase h-9 px-4", tournament.isElite ? "bg-amber-500 hover:bg-amber-600 text-white" : "")}
              data-testid="open-public-url"
              onClick={() => window.open(`/public/tournament/${tourneyId}`, '_blank')}
            >
              <Share2 className="h-3 w-3 mr-1.5" /> Open
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="bracket">
        <TabsList className="bg-muted/30 h-14 p-1.5 rounded-2xl border w-full md:w-fit flex-wrap">
          <TabsTrigger value="bracket" className="rounded-xl font-black text-xs uppercase px-6 flex-1 md:flex-none data-[state=active]:bg-black data-[state=active]:text-white">Bracket</TabsTrigger>
          <TabsTrigger value="teams" className="rounded-xl font-black text-xs uppercase px-6 flex-1 md:flex-none data-[state=active]:bg-black data-[state=active]:text-white">Teams ({teams.length})</TabsTrigger>
          <TabsTrigger value="standings" className="rounded-xl font-black text-xs uppercase px-6 flex-1 md:flex-none data-[state=active]:bg-black data-[state=active]:text-white">Standings</TabsTrigger>
          {tournament.isElite && (
            <>
              <TabsTrigger value="roster" className="rounded-xl font-black text-xs uppercase px-6 flex-1 md:flex-none data-[state=active]:bg-amber-500 data-[state=active]:text-white" data-testid="roster-tab">Roster</TabsTrigger>
              <TabsTrigger value="compliance" className="rounded-xl font-black text-xs uppercase px-6 flex-1 md:flex-none data-[state=active]:bg-amber-500 data-[state=active]:text-white" data-testid="compliance-tab">Compliance</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="bracket" className="mt-6">
          {matches.length === 0 ? (
            <div className="py-24 text-center border-2 border-dashed rounded-[2.5rem] opacity-40">
              <Trophy className="h-12 w-12 mx-auto mb-4" />
              <p className="font-black uppercase text-sm">Add teams then generate the bracket</p>
            </div>
          ) : (
            <div className="overflow-x-auto pb-4">
              <div className="flex gap-8 min-w-max items-start">
                {Object.entries(roundGroups).sort(([a], [b]) => Number(a) - Number(b)).map(([round, roundMatches]) => (
                  <div key={round} className="flex flex-col gap-4 min-w-[240px]">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-1">{roundNames(Number(round))}</p>
                    <div className="flex flex-col gap-6" style={{ paddingTop: `${(Number(round) - 1) * 40}px` }}>
                      {roundMatches.map(m => (
                        <BracketMatch key={m.id} match={m} onScore={(match) => {
                          if (match.teamA === 'TBD' || match.teamB === 'TBD') return;
                          setScoringMatch(match);
                          setScoreA(String(match.scoreA));
                          setScoreB(String(match.scoreB));
                        }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="teams" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map((t, i) => {
              const s = standings.find(r => r.name === t);
              return (
                <Card key={i} className="rounded-[2rem] border-none shadow-sm ring-1 ring-black/5 hover:shadow-md transition-all">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <span className="font-black text-primary text-lg">{t[0]}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-black uppercase tracking-tight">{t}</p>
                      <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">
                        Seed #{i + 1} {s ? `| ${s.w}W ${s.l}L ${s.d}D` : ''}
                      </p>
                    </div>
                    {s && s.pts > 0 && <Badge className="bg-primary text-white border-none font-black text-[8px]">{s.pts} PTS</Badge>}
                  </CardContent>
                </Card>
              );
            })}
            {teams.length === 0 && (
              <div className="col-span-full py-16 text-center border-2 border-dashed rounded-[2.5rem] opacity-40">
                <p className="font-black uppercase text-sm">No teams yet - add teams to begin</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="standings" className="mt-6">
          <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden">
            <div className="h-2 bg-primary w-full" />
            <div className="p-2">
              <div className="hidden sm:flex items-center justify-between px-6 py-3 text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                <span className="w-8">#</span>
                <span className="flex-1">Team</span>
                <span className="w-10 text-center">W</span>
                <span className="w-10 text-center">L</span>
                <span className="w-10 text-center">D</span>
                <span className="w-12 text-center">GD</span>
                <span className="w-14 text-right">PTS</span>
              </div>
              {standings.map((row, i) => (
                <div key={row.name} className={cn("flex items-center justify-between px-6 py-4 rounded-2xl transition-colors", i === 0 && "bg-primary/5")}>
                  <span className={cn("text-lg font-black w-8", i === 0 ? "text-primary" : "text-muted-foreground")}>{i + 1}</span>
                  <span className="font-black uppercase tracking-tight flex-1">{row.name}</span>
                  <span className="w-10 text-center text-sm font-black">{row.w}</span>
                  <span className="w-10 text-center text-sm font-black">{row.l}</span>
                  <span className="w-10 text-center text-sm font-black">{row.d}</span>
                  <span className="w-12 text-center text-sm font-black">{row.gf - row.ga > 0 ? '+' : ''}{row.gf - row.ga}</span>
                  <Badge className={cn("w-14 justify-center border-none font-black", i === 0 ? "bg-primary text-white" : "bg-muted")}>{row.pts}</Badge>
                </div>
              ))}
              {standings.length === 0 && <div className="py-12 text-center opacity-40"><p className="font-black uppercase text-sm">No scores recorded yet</p></div>}
            </div>
          </Card>
        </TabsContent>

        {/* Roster Tab (Elite only) */}
        {tournament.isElite && (
          <TabsContent value="roster" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Team Rosters Overview</h3>
                <Badge className="bg-amber-500 text-white border-none text-[8px] font-black">{teams.length} Teams</Badge>
              </div>
              {teams.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {teams.map((teamName, i) => {
                    const teamObj = userTeams.find(t => t.name === teamName);
                    return (
                      <Card key={i} className="rounded-[2rem] border-none shadow-xl ring-1 ring-amber-400/20 overflow-hidden group">
                        <div className="h-1.5 bg-gradient-to-r from-amber-400 to-amber-600 w-full" />
                        <CardContent className="p-6 space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-black text-lg">{teamName[0]}</div>
                              <div>
                                <h4 className="font-black uppercase text-sm tracking-tight">{teamName}</h4>
                                <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Seed #{i + 1}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="text-[8px] font-black border-amber-400/30 text-amber-600">
                              {teamObj ? 'Platform Team' : 'External'}
                            </Badge>
                          </div>
                          {teamObj ? (
                            <div className="space-y-2 pt-2 border-t">
                              <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Roster visible to organizer</p>
                              <div className="flex flex-wrap gap-1.5">
                                {/* Platform team roster is viewable */}
                                <Badge className="bg-muted font-bold text-[8px] h-5">{teamObj.sport || 'Multi-Sport'}</Badge>
                                {teamObj.isPro && <Badge className="bg-amber-500 text-white border-none text-[7px] font-black h-5">PRO</Badge>}
                              </div>
                            </div>
                          ) : (
                            <p className="text-[9px] font-bold text-muted-foreground italic pt-2 border-t">External team — roster not available on platform</p>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="py-20 text-center border-2 border-dashed rounded-[2.5rem] opacity-30">
                  <Users className="h-10 w-10 mx-auto mb-3" />
                  <p className="font-black uppercase text-sm">No teams enrolled yet</p>
                </div>
              )}
            </div>
          </TabsContent>
        )}

        {/* Compliance Tab (Elite only) */}
        {tournament.isElite && (
          <TabsContent value="compliance" className="mt-6">
            <div className="space-y-8">
              {/* Waiver Setup */}
              <Card className="rounded-[2.5rem] border-none shadow-xl ring-1 ring-amber-400/20 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 w-full" />
                <CardContent className="p-8 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-amber-100 p-3 rounded-2xl text-amber-600"><Shield className="h-6 w-6" /></div>
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-tight">Compliance Waivers</h3>
                      <p className="text-[10px] text-amber-600/60 font-bold uppercase tracking-widest">Manage liability and participation waivers for the tournament</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-5 bg-amber-50 rounded-2xl border-2 border-dashed border-amber-400/30">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest">Individual Participant Waiver</p>
                      <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">All participants must sign before competing</p>
                    </div>
                    <Switch
                      checked={tournament.waiverEnabled || false}
                      onCheckedChange={async (checked) => {
                        await updateDoc(doc(db!, 'tournaments', tourneyId), { waiverEnabled: checked });
                        toast({ title: checked ? "Waiver Enabled" : "Waiver Disabled" });
                      }}
                    />
                  </div>

                  {tournament.waiverEnabled && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest">Waiver Text</Label>
                        <Textarea
                          data-testid="waiver-text"
                          value={tournament.waiverText || ''}
                          onChange={async (e) => {
                            await updateDoc(doc(db!, 'tournaments', tourneyId), { waiverText: e.target.value });
                          }}
                          placeholder="Enter your liability waiver, code of conduct, and participation agreement text..."
                          className="min-h-[120px] rounded-xl border-2 font-medium"
                        />
                      </div>

                      {/* Public Waiver Portal URL */}
                      <div className="p-5 bg-white rounded-2xl border-2 shadow-sm space-y-3">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-amber-600" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Public Signature Portal</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="bg-muted/50 px-3 py-2 rounded-lg text-[10px] font-bold border shadow-inner truncate flex-1">
                            {typeof window !== 'undefined' ? `${window.location.origin}/public/tournament/${tourneyId}#waiver` : ''}
                          </code>
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-xl font-black text-[9px] uppercase h-9 px-4"
                            onClick={() => {
                              navigator.clipboard.writeText(`${window.location.origin}/public/tournament/${tourneyId}#waiver`);
                              toast({ title: "Copied!", description: "Waiver URL copied" });
                            }}
                          >
                            <Copy className="h-3 w-3 mr-1.5" /> Copy
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Team Agreement Section */}
                  <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-amber-600" />
                      <div>
                        <p className="text-sm font-black uppercase tracking-tight">Official Squad Agreements</p>
                        <p className="text-[9px] text-muted-foreground font-bold">Team representatives must confirm compliance</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {teams.map((teamName, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-muted/10 rounded-xl border hover:bg-muted/20 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center font-black text-xs">{teamName[0]}</div>
                            <span className="text-xs font-black uppercase tracking-tight">{teamName}</span>
                          </div>
                          <Badge variant="outline" className="text-[8px] font-black border-amber-400/30 text-amber-600">
                            {tournament.waiverSignatures?.[teamName] ? 'Signed' : 'Pending'}
                          </Badge>
                        </div>
                      ))}
                      {teams.length === 0 && <p className="text-[10px] font-bold text-muted-foreground italic text-center py-4">No teams enrolled yet</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Add Team Dialog */}
      <Dialog open={isAddTeamOpen} onOpenChange={setIsAddTeamOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase">Add Team</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <Label className="text-[10px] font-black uppercase tracking-widest">Team Name</Label>
            <Input data-testid="add-team-name" value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="e.g. Thunder FC" className="h-12 rounded-xl border-2 font-bold" />
          </div>
          <DialogFooter>
            <Button data-testid="add-team-submit" className="w-full h-14 rounded-2xl font-black" onClick={handleAddTeam} disabled={!newTeamName.trim()}>Add to Bracket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Teams Dialog */}
      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md overflow-hidden p-0">
          <div className="h-2 bg-primary w-full" />
          <div className="p-8 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase">Import Teams</DialogTitle>
              <DialogDescription className="font-bold text-primary uppercase tracking-widest text-[10px]">Select squads from your platform</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[300px]">
              <div className="space-y-2">
                {importableTeams.map(name => (
                  <label key={name} className="flex items-center gap-3 p-3 rounded-xl border hover:bg-muted/30 cursor-pointer transition-all">
                    <Checkbox
                      checked={selectedImportTeams.includes(name)}
                      onCheckedChange={checked => {
                        setSelectedImportTeams(prev =>
                          checked ? [...prev, name] : prev.filter(n => n !== name)
                        );
                      }}
                    />
                    <span className="font-black text-sm uppercase">{name}</span>
                  </label>
                ))}
                {importableTeams.length === 0 && (
                  <p className="text-center py-8 text-muted-foreground text-sm font-bold">All your teams are already in the tournament</p>
                )}
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button data-testid="import-teams-submit" className="w-full h-14 rounded-2xl font-black" onClick={handleImportTeams} disabled={selectedImportTeams.length === 0}>
                Import {selectedImportTeams.length} Team(s)
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Score Dialog */}
      <Dialog open={!!scoringMatch} onOpenChange={() => setScoringMatch(null)}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-sm">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase">Record Score</DialogTitle></DialogHeader>
          {scoringMatch && (
            <div className="space-y-6 py-4">
              {[{ team: scoringMatch.teamA, score: scoreA, set: setScoreA },
                { team: scoringMatch.teamB, score: scoreB, set: setScoreB }
              ].map(({ team, score, set }, i) => (
                <div key={i} className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">{team}</Label>
                  <Input data-testid={`score-input-${i}`} type="number" min="0" value={score} onChange={e => set(e.target.value)} className="h-14 rounded-xl border-2 font-black text-2xl text-center" />
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button data-testid="save-score-btn" className="w-full h-14 rounded-2xl font-black shadow-xl" onClick={handleSaveScore} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Score"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
