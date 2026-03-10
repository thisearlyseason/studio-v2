"use client";

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTeam } from '@/components/providers/team-provider';
import { useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, updateDoc, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Plus, ArrowLeft, Users, Calendar, Play, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

type Match = {
  id: string;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  round: number;
  isCompleted: boolean;
  startTime?: string;
  fieldId?: string;
};

function BracketMatch({ match, onScore }: { match: Match; onScore: (m: Match) => void }) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 overflow-hidden shadow-sm min-w-[200px] cursor-pointer hover:border-primary/40 transition-all group",
        match.isCompleted ? "border-green-500/30 bg-green-50/30" : "border-muted bg-white"
      )}
      onClick={() => onScore(match)}
    >
      {[{ name: match.teamA, score: match.scoreA }, { name: match.teamB, score: match.scoreB }].map((t, i) => (
        <div key={i} className={cn("flex items-center justify-between px-4 py-3", i === 0 && "border-b")}>
          <span className="font-black text-xs uppercase tracking-tight truncate max-w-[120px]">{t.name || 'TBD'}</span>
          <span className={cn("font-black text-lg w-8 text-right", match.isCompleted && t.score > (i === 0 ? match.scoreB : match.scoreA) && "text-green-600")}>{t.score ?? '-'}</span>
        </div>
      ))}
    </div>
  );
}

export default function TournamentDetailPage() {
  const { tourneyId } = useParams<{ tourneyId: string }>();
  const router = useRouter();
  const { user, isPro } = useTeam();
  const db = useFirestore();

  const tourneyRef = useMemoFirebase(() => db ? doc(db, 'tournaments', tourneyId) : null, [db, tourneyId]);
  const { data: tournament, isLoading } = useDoc<any>(tourneyRef);

  const [isAddTeamOpen, setIsAddTeamOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [scoringMatch, setScoringMatch] = useState<Match | null>(null);
  const [scoreA, setScoreA] = useState('0');
  const [scoreB, setScoreB] = useState('0');
  const [isSaving, setIsSaving] = useState(false);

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
    const table: Record<string, { w: number; l: number; pts: number }> = {};
    teams.forEach(t => (table[t] = { w: 0, l: 0, pts: 0 }));
    matches.filter(m => m.isCompleted).forEach(m => {
      if (!table[m.teamA]) table[m.teamA] = { w: 0, l: 0, pts: 0 };
      if (!table[m.teamB]) table[m.teamB] = { w: 0, l: 0, pts: 0 };
      if (m.scoreA > m.scoreB) { table[m.teamA].w++; table[m.teamB].l++; table[m.teamA].pts += 3; }
      else if (m.scoreB > m.scoreA) { table[m.teamB].w++; table[m.teamA].l++; table[m.teamB].pts += 3; }
      else { table[m.teamA].pts++; table[m.teamB].pts++; }
    });
    return Object.entries(table).map(([name, s]) => ({ name, ...s })).sort((a, b) => b.pts - a.pts);
  }, [matches, teams]);

  const handleAddTeam = async () => {
    if (!newTeamName.trim() || !db) return;
    const updated = [...teams, newTeamName.trim()];
    await updateDoc(doc(db, 'tournaments', tourneyId), { teams: updated });
    setNewTeamName('');
    setIsAddTeamOpen(false);
    toast({ title: "Team Added", description: `${newTeamName} joined the tournament.` });
  };

  const generateBracket = async () => {
    if (!db || teams.length < 2) return;
    setIsSaving(true);
    const newMatches: Match[] = [];
    const fmt = tournament?.format;

    if (fmt === 'round_robin') {
      const n = teams.length;
      const list = n % 2 === 0 ? [...teams] : [...teams, 'BYE'];
      const rounds = list.length - 1;
      for (let r = 0; r < rounds; r++) {
        for (let i = 0; i < list.length / 2; i++) {
          const a = list[i], b = list[list.length - 1 - i];
          if (a === 'BYE' || b === 'BYE') continue;
          newMatches.push({ id: `m_${r}_${i}`, teamA: a, teamB: b, scoreA: 0, scoreB: 0, round: r + 1, isCompleted: false });
        }
        // rotate (keep first fixed)
        list.splice(1, 0, list.pop()!);
      }
    } else {
      // single/double: seed bracket
      let seeds = [...teams];
      while (seeds.length < Math.pow(2, Math.ceil(Math.log2(seeds.length)))) seeds.push('BYE');
      for (let i = 0; i < seeds.length / 2; i++) {
        const a = seeds[i * 2], b = seeds[i * 2 + 1];
        if (a === 'BYE' || b === 'BYE') continue;
        newMatches.push({ id: `m_1_${i}`, teamA: a, teamB: b, scoreA: 0, scoreB: 0, round: 1, isCompleted: false });
      }
    }
    await updateDoc(doc(db, 'tournaments', tourneyId), { matches: newMatches, status: 'active' });
    setIsSaving(false);
    toast({ title: "Bracket Generated!", description: `${newMatches.length} matches scheduled.` });
  };

  const handleSaveScore = async () => {
    if (!scoringMatch || !db) return;
    setIsSaving(true);
    const updatedMatches = matches.map(m =>
      m.id === scoringMatch.id
        ? { ...m, scoreA: parseInt(scoreA) || 0, scoreB: parseInt(scoreB) || 0, isCompleted: true }
        : m
    );
    await updateDoc(doc(db, 'tournaments', tourneyId), { matches: updatedMatches });
    setScoringMatch(null);
    setIsSaving(false);
    toast({ title: "Score Saved" });
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );

  if (!tournament) return (
    <div className="py-24 text-center space-y-4">
      <Trophy className="h-12 w-12 mx-auto opacity-20" />
      <p className="font-black uppercase">Tournament not found</p>
      <Button onClick={() => router.push('/tournament')}>Back to Tournaments</Button>
    </div>
  );

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-2xl" onClick={() => router.push('/tournament')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-3">
            <Badge className="bg-primary/10 text-primary border-none font-black uppercase text-[9px] h-6 px-3">{tournament.format?.replace('_', ' ')}</Badge>
            <Badge className={cn("border-none font-black text-[9px] h-6 px-3", tournament.status === 'active' ? "bg-green-500 text-white" : "bg-muted text-muted-foreground")}>{tournament.status}</Badge>
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">{tournament.name}</h1>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl font-black uppercase text-xs h-12 px-6" onClick={() => setIsAddTeamOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Team
          </Button>
          {matches.length === 0 && teams.length >= 2 && (
            <Button className="rounded-2xl font-black uppercase text-xs h-12 px-6 shadow-xl shadow-primary/20" onClick={generateBracket} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Play className="h-4 w-4 mr-2" />}
              Generate Bracket
            </Button>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Teams', value: teams.length, icon: Users },
          { label: 'Matches', value: matches.length, icon: Calendar },
          { label: 'Completed', value: matches.filter(m => m.isCompleted).length, icon: CheckCircle2 },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="rounded-[2rem] border-none shadow-sm ring-1 ring-black/5">
            <CardContent className="p-6 flex items-center gap-4">
              <Icon className="h-8 w-8 text-primary opacity-30" />
              <div><p className="text-3xl font-black">{value}</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="bracket">
        <TabsList className="bg-muted/30 h-14 p-1.5 rounded-2xl border w-full md:w-fit">
          <TabsTrigger value="bracket" className="rounded-xl font-black text-xs uppercase px-8 flex-1 md:flex-none data-[state=active]:bg-black data-[state=active]:text-white">Bracket</TabsTrigger>
          <TabsTrigger value="teams" className="rounded-xl font-black text-xs uppercase px-8 flex-1 md:flex-none data-[state=active]:bg-black data-[state=active]:text-white">Teams</TabsTrigger>
          <TabsTrigger value="standings" className="rounded-xl font-black text-xs uppercase px-8 flex-1 md:flex-none data-[state=active]:bg-black data-[state=active]:text-white">Standings</TabsTrigger>
        </TabsList>

        <TabsContent value="bracket" className="mt-6">
          {matches.length === 0 ? (
            <div className="py-24 text-center border-2 border-dashed rounded-[2.5rem] opacity-40">
              <Trophy className="h-12 w-12 mx-auto mb-4" />
              <p className="font-black uppercase text-sm">Add teams then generate the bracket</p>
            </div>
          ) : (
            <div className="overflow-x-auto pb-4">
              <div className="flex gap-8 min-w-max">
                {Object.entries(roundGroups).sort(([a], [b]) => Number(a) - Number(b)).map(([round, roundMatches]) => (
                  <div key={round} className="flex flex-col gap-4">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-1">Round {round}</p>
                    <div className="flex flex-col gap-4">
                      {roundMatches.map(m => (
                        <BracketMatch key={m.id} match={m} onScore={(match) => { setScoringMatch(match); setScoreA(String(match.scoreA)); setScoreB(String(match.scoreB)); }} />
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
            {teams.map((t, i) => (
              <Card key={i} className="rounded-[2rem] border-none shadow-sm ring-1 ring-black/5">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <span className="font-black text-primary text-lg">{t[0]}</span>
                  </div>
                  <div><p className="font-black uppercase tracking-tight">{t}</p><p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">Seed #{i + 1}</p></div>
                </CardContent>
              </Card>
            ))}
            {teams.length === 0 && (
              <div className="col-span-full py-16 text-center border-2 border-dashed rounded-[2.5rem] opacity-40">
                <p className="font-black uppercase text-sm">No teams yet — add teams to begin</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="standings" className="mt-6">
          <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden">
            <div className="h-2 bg-primary w-full" />
            <div className="p-2">
              {standings.map((row, i) => (
                <div key={row.name} className={cn("flex items-center justify-between px-6 py-4 rounded-2xl transition-colors", i === 0 && "bg-primary/5")}>
                  <div className="flex items-center gap-4">
                    <span className={cn("text-lg font-black w-8", i === 0 ? "text-primary" : "text-muted-foreground")}>{i + 1}</span>
                    <span className="font-black uppercase tracking-tight">{row.name}</span>
                  </div>
                  <div className="flex items-center gap-6 text-[10px] font-black uppercase text-muted-foreground">
                    <span>{row.w}W</span><span>{row.l}L</span>
                    <Badge className={cn("border-none font-black", i === 0 ? "bg-primary text-white" : "bg-muted")}>{row.pts} PTS</Badge>
                  </div>
                </div>
              ))}
              {standings.length === 0 && <div className="py-12 text-center opacity-40"><p className="font-black uppercase text-sm">No scores recorded yet</p></div>}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Team Dialog */}
      <Dialog open={isAddTeamOpen} onOpenChange={setIsAddTeamOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase">Add Team</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <Label className="text-[10px] font-black uppercase tracking-widest">Team Name</Label>
            <Input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="e.g. Thunder FC" className="h-12 rounded-xl border-2 font-bold" />
          </div>
          <DialogFooter>
            <Button className="w-full h-14 rounded-2xl font-black" onClick={handleAddTeam} disabled={!newTeamName.trim()}>Add to Bracket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Score Dialog */}
      <Dialog open={!!scoringMatch} onOpenChange={() => setScoringMatch(null)}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-sm">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase">Record Score</DialogTitle></DialogHeader>
          {scoringMatch && (
            <div className="space-y-6 py-4">
              {[{ team: scoringMatch.teamA, score: scoreA, set: setScoreA }, { team: scoringMatch.teamB, score: scoreB, set: setScoreB }].map(({ team, score, set }, i) => (
                <div key={i} className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">{team}</Label>
                  <Input type="number" min="0" value={score} onChange={e => set(e.target.value)} className="h-14 rounded-xl border-2 font-black text-2xl text-center" />
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button className="w-full h-14 rounded-2xl font-black shadow-xl" onClick={handleSaveScore} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Score"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
