"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Calendar, Users, CheckCircle2, Loader2, Shield, Swords, Clock, MapPin, Crown, Medal, Award, ChevronRight } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import { cn } from '@/lib/utils';

function getApp() {
  return getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
}

type Match = { id: string; teamA: string; teamB: string; scoreA: number; scoreB: number; round: number; isCompleted: boolean; date?: string; startTime?: string };

export default function PublicTournamentPage() {
  const { tourneyId } = useParams<{ tourneyId: string }>();
  const [tournament, setTournament] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const app = getApp();
        const db = getFirestore(app);
        const snap = await getDoc(doc(db, 'tournaments', tourneyId));
        if (snap.exists()) setTournament({ id: snap.id, ...snap.data() });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [tourneyId]);

  const matches: Match[] = useMemo(() => tournament?.matches || [], [tournament]);
  const teams: string[] = useMemo(() => tournament?.teams || [], [tournament]);
  const isElite = tournament?.isElite;

  const standings = useMemo(() => {
    const table: Record<string, { name: string; w: number; l: number; d: number; pts: number; gf: number; ga: number }> = {};
    teams.forEach(t => (table[t] = { name: t, w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0 }));
    matches.filter(m => m.isCompleted).forEach(m => {
      if (!table[m.teamA]) table[m.teamA] = { name: m.teamA, w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0 };
      if (!table[m.teamB]) table[m.teamB] = { name: m.teamB, w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0 };
      table[m.teamA].gf += m.scoreA; table[m.teamA].ga += m.scoreB;
      table[m.teamB].gf += m.scoreB; table[m.teamB].ga += m.scoreA;
      if (m.scoreA > m.scoreB) { table[m.teamA].w++; table[m.teamB].l++; table[m.teamA].pts += 3; }
      else if (m.scoreB > m.scoreA) { table[m.teamB].w++; table[m.teamA].l++; table[m.teamB].pts += 3; }
      else { table[m.teamA].d++; table[m.teamB].d++; table[m.teamA].pts++; table[m.teamB].pts++; }
    });
    return Object.values(table).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga));
  }, [matches, teams]);

  const roundGroups = useMemo(() => {
    const groups: Record<number, Match[]> = {};
    matches.forEach(m => { if (!groups[m.round]) groups[m.round] = []; groups[m.round].push(m); });
    return groups;
  }, [matches]);

  const completedCount = matches.filter(m => m.isCompleted).length;
  const totalRounds = matches.length ? Math.max(...matches.map(m => m.round)) : 0;
  const roundName = (r: number) => {
    if (r === totalRounds && tournament?.format !== 'round_robin') return 'Final';
    if (r === totalRounds - 1 && tournament?.format !== 'round_robin') return 'Semifinal';
    return `Round ${r}`;
  };

  const podiumIcons = [Crown, Medal, Award];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  if (!tournament) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-muted/30">
      <BrandLogo variant="light-background" className="h-10 w-40 mb-8" />
      <Card className="max-w-md w-full text-center p-10 rounded-[2.5rem] shadow-2xl border-none">
        <Shield className="h-12 w-12 text-primary/20 mx-auto mb-4" />
        <h2 className="text-2xl font-black uppercase tracking-tight">Tournament Not Found</h2>
        <p className="text-muted-foreground mt-2 font-medium">This public link is not active or the tournament has been removed.</p>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      {/* Header */}
      <nav className={cn("sticky top-0 z-50 shadow-xl p-5", isElite ? "bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-white" : "bg-black text-white")}>
        <div className="container mx-auto flex items-center justify-between">
          <BrandLogo variant="dark-background" className="h-8 w-32" />
          <div className="flex items-center gap-3">
            {isElite && <Badge className="bg-amber-400 text-black border-none font-black uppercase text-[9px] tracking-widest px-3 h-6">Elite</Badge>}
            <Badge className="bg-primary text-white border-none font-black uppercase text-[9px] tracking-widest px-3 h-6">Live Hub</Badge>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 mt-10 space-y-10">
        {/* Title */}
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="font-black uppercase text-[9px] tracking-widest">{tournament.format?.replace('_', ' ')}</Badge>
            <Badge className={cn("border-none font-black text-[8px] h-5 px-2", tournament.status === 'active' ? "bg-green-500 text-white" : tournament.status === 'completed' ? "bg-black text-white" : "bg-muted")}>{tournament.status}</Badge>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">{tournament.name}</h1>
          <p className="text-muted-foreground font-black uppercase tracking-[0.2em] text-xs">Official Public Spectator Hub</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border font-bold text-sm">
              <Users className="h-4 w-4 text-primary" /> {teams.length} Teams
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border font-bold text-sm">
              <Swords className="h-4 w-4 text-primary" /> {matches.length} Matches
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border font-bold text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-500" /> {completedCount} Completed
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main: Bracket / Schedule */}
          <div className="lg:col-span-2 space-y-10">
            <section className="space-y-6">
              <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                <Trophy className="h-6 w-6 text-primary" /> Match Bracket
              </h2>
              {matches.length > 0 ? (
                <div className="space-y-8">
                  {Object.entries(roundGroups).sort(([a], [b]) => Number(a) - Number(b)).map(([round, rMatches]) => (
                    <div key={round} className="space-y-4">
                      <div className="flex items-center gap-4">
                        <Badge className="bg-black text-white font-black uppercase text-[10px] px-4 h-7">{roundName(Number(round))}</Badge>
                        <div className="h-px bg-muted flex-1" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {rMatches.map(m => {
                          const winner = m.isCompleted ? (m.scoreA > m.scoreB ? m.teamA : m.scoreB > m.scoreA ? m.teamB : null) : null;
                          return (
                            <Card key={m.id} className={cn("rounded-2xl border-none shadow-md overflow-hidden ring-1", m.isCompleted ? "ring-green-500/20 bg-green-50/20" : "ring-black/5 bg-white")}>
                              {m.date && (
                                <div className="px-4 py-2 bg-muted/30 border-b flex items-center gap-2 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                                  <Clock className="h-3 w-3" /> {m.date} {m.startTime && `at ${m.startTime}`}
                                </div>
                              )}
                              <div className="p-5">
                                <div className="grid grid-cols-7 items-center gap-4">
                                  <div className="col-span-3 text-right">
                                    <div className="flex items-center justify-end gap-2 mb-1">
                                      <p className={cn("font-black text-xs uppercase truncate", winner === m.teamA && "text-green-600")}>{m.teamA || 'TBD'}</p>
                                      {winner === m.teamA && <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />}
                                    </div>
                                    <p className="text-3xl font-black text-primary leading-none">{m.isCompleted ? m.scoreA : '-'}</p>
                                  </div>
                                  <div className="col-span-1 flex items-center justify-center opacity-20 font-black text-[10px]">VS</div>
                                  <div className="col-span-3">
                                    <div className="flex items-center gap-2 mb-1">
                                      {winner === m.teamB && <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />}
                                      <p className={cn("font-black text-xs uppercase truncate", winner === m.teamB && "text-green-600")}>{m.teamB || 'TBD'}</p>
                                    </div>
                                    <p className="text-3xl font-black text-primary leading-none">{m.isCompleted ? m.scoreB : '-'}</p>
                                  </div>
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center border-2 border-dashed rounded-[2.5rem] opacity-30">
                  <Swords className="h-10 w-10 mx-auto mb-3" />
                  <p className="font-black uppercase text-sm">Bracket not yet generated</p>
                </div>
              )}
            </section>
          </div>

          {/* Sidebar: Leaderboard + Teams */}
          <aside className="space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                <Crown className="h-5 w-5 text-amber-500" /> Leaderboard
              </h2>
              <Card className={cn("rounded-[2rem] border-none shadow-xl overflow-hidden bg-white ring-1 ring-black/5", isElite && "ring-amber-400/30")}>
                {isElite && <div className="h-1.5 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600" />}
                <CardContent className="p-0">
                  {standings.length > 0 ? standings.map((team, i) => {
                    const PodiumIcon = podiumIcons[i] || null;
                    return (
                      <div key={team.name} className={cn("flex justify-between items-center px-6 py-5 border-b last:border-0 hover:bg-primary/5 transition-colors", i === 0 && "bg-amber-50/50")}>
                        <div className="flex items-center gap-4">
                          {PodiumIcon ? (
                            <PodiumIcon className={cn("h-5 w-5", i === 0 ? "text-amber-500" : i === 1 ? "text-gray-400" : "text-amber-700")} />
                          ) : (
                            <span className="text-xs font-black text-muted-foreground w-5 text-center">{i + 1}</span>
                          )}
                          <span className="text-sm font-black uppercase tracking-tight">{team.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-bold text-muted-foreground">{team.w}W {team.l}L {team.d}D</span>
                          <Badge className={cn("border-none font-black text-[10px] px-3 h-6", i === 0 ? "bg-amber-500 text-white" : "bg-primary text-white")}>{team.pts}</Badge>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="py-12 text-center opacity-30">
                      <Trophy className="h-8 w-8 mx-auto mb-2" />
                      <p className="text-[10px] font-black uppercase">No scores yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                <Users className="h-5 w-5 text-primary" /> Participating Teams
              </h2>
              <div className="space-y-2">
                {teams.map((t, i) => (
                  <Card key={t} className="rounded-2xl border-none shadow-sm ring-1 ring-black/5 bg-white">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm", isElite ? "bg-amber-100 text-amber-600" : "bg-primary/10 text-primary")}>{t[0]}</div>
                      <div>
                        <p className="font-black uppercase text-sm tracking-tight">{t}</p>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Seed #{i + 1}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>

      <footer className="mt-16 text-center">
        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.3em] opacity-40">The Squad Public Spectator Hub &bull; Powered by The Squad</p>
      </footer>
    </div>
  );
}
