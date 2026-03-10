"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Users, Loader2, Calendar, MapPin, Trophy, Crown, Medal, Award, Swords, CheckCircle2, Clock } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import { cn } from '@/lib/utils';

function getApp() {
  return getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
}

type LeagueMatch = { id: string; teamA: string; teamB: string; scoreA: number; scoreB: number; date?: string; time?: string; isCompleted: boolean };

export default function PublicLeaguePage() {
  const { leagueId } = useParams<{ leagueId: string }>();
  const [league, setLeague] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const app = getApp();
        const db = getFirestore(app);
        const snap = await getDoc(doc(db, 'leagues', leagueId));
        if (snap.exists()) setLeague({ id: snap.id, ...snap.data() });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [leagueId]);

  const matches: LeagueMatch[] = useMemo(() => league?.matches || [], [league]);
  const teamNames: string[] = useMemo(() => Object.keys(league?.teams || {}), [league]);

  const standings = useMemo(() => {
    const table: Record<string, { name: string; w: number; l: number; d: number; pts: number; gf: number; ga: number; gp: number }> = {};
    teamNames.forEach(t => (table[t] = { name: t, w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0, gp: 0 }));
    matches.filter(m => m.isCompleted).forEach(m => {
      if (!table[m.teamA]) table[m.teamA] = { name: m.teamA, w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0, gp: 0 };
      if (!table[m.teamB]) table[m.teamB] = { name: m.teamB, w: 0, l: 0, d: 0, pts: 0, gf: 0, ga: 0, gp: 0 };
      table[m.teamA].gp++; table[m.teamB].gp++;
      table[m.teamA].gf += m.scoreA; table[m.teamA].ga += m.scoreB;
      table[m.teamB].gf += m.scoreB; table[m.teamB].ga += m.scoreA;
      if (m.scoreA > m.scoreB) { table[m.teamA].w++; table[m.teamB].l++; table[m.teamA].pts += 3; }
      else if (m.scoreB > m.scoreA) { table[m.teamB].w++; table[m.teamA].l++; table[m.teamB].pts += 3; }
      else { table[m.teamA].d++; table[m.teamB].d++; table[m.teamA].pts++; table[m.teamB].pts++; }
    });
    return Object.values(table).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga));
  }, [matches, teamNames]);

  const podiumIcons = [Crown, Medal, Award];

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-muted/30"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  if (!league) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-muted/30">
      <BrandLogo variant="light-background" className="h-10 w-40 mb-8" />
      <Card className="max-w-md w-full text-center p-10 rounded-[2.5rem] shadow-2xl border-none">
        <Shield className="h-12 w-12 text-primary/20 mx-auto mb-4" />
        <h2 className="text-2xl font-black uppercase tracking-tight">League Not Found</h2>
        <p className="text-muted-foreground mt-2 font-medium">This public link is not active or the league has been removed.</p>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <nav className="bg-black text-white p-5 sticky top-0 z-50 shadow-xl">
        <div className="container mx-auto flex items-center justify-between">
          <BrandLogo variant="dark-background" className="h-8 w-32" />
          <Badge className="bg-primary text-white border-none font-black uppercase text-[9px] tracking-widest px-3 h-6">League Hub</Badge>
        </div>
      </nav>

      <div className="container mx-auto px-4 mt-10 space-y-10">
        <header className="space-y-4">
          <Badge variant="outline" className="font-black uppercase text-[9px] tracking-widest">{league.sport}</Badge>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">{league.name}</h1>
          <p className="text-muted-foreground font-black uppercase tracking-[0.2em] text-xs">Official League Standings</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border font-bold text-sm"><Users className="h-4 w-4 text-primary" /> {teamNames.length} Teams</div>
            {league.location && <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border font-bold text-sm"><MapPin className="h-4 w-4 text-primary" /> {league.location}</div>}
            {league.startDate && <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border font-bold text-sm"><Calendar className="h-4 w-4 text-primary" /> {league.startDate}</div>}
          </div>
          {league.description && <p className="text-sm font-medium text-muted-foreground max-w-2xl leading-relaxed mt-4">{league.description}</p>}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-10">
            {/* Standings Table */}
            <section className="space-y-6">
              <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><Trophy className="h-6 w-6 text-primary" /> Standings</h2>
              <Card className="rounded-[2rem] border-none shadow-xl overflow-hidden ring-1 ring-black/5">
                <div className="h-2 bg-primary w-full" />
                <div className="p-2">
                  <div className="hidden sm:flex items-center justify-between px-6 py-3 text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                    <span className="w-8">#</span><span className="flex-1">Team</span><span className="w-10 text-center">GP</span><span className="w-10 text-center">W</span><span className="w-10 text-center">L</span><span className="w-10 text-center">D</span><span className="w-12 text-center">GD</span><span className="w-14 text-right">PTS</span>
                  </div>
                  {standings.length > 0 ? standings.map((row, i) => {
                    const PIcon = podiumIcons[i];
                    return (
                      <div key={row.name} className={cn("flex items-center justify-between px-6 py-4 rounded-2xl transition-colors", i === 0 && "bg-amber-50/50")}>
                        <div className="w-8">{PIcon ? <PIcon className={cn("h-5 w-5", i === 0 ? "text-amber-500" : i === 1 ? "text-gray-400" : "text-amber-700")} /> : <span className="text-lg font-black text-muted-foreground">{i + 1}</span>}</div>
                        <span className="font-black uppercase tracking-tight flex-1">{row.name}</span>
                        <span className="w-10 text-center text-sm font-black">{row.gp}</span>
                        <span className="w-10 text-center text-sm font-black">{row.w}</span>
                        <span className="w-10 text-center text-sm font-black">{row.l}</span>
                        <span className="w-10 text-center text-sm font-black">{row.d}</span>
                        <span className="w-12 text-center text-sm font-black">{row.gf - row.ga > 0 ? '+' : ''}{row.gf - row.ga}</span>
                        <Badge className={cn("w-14 justify-center border-none font-black", i === 0 ? "bg-amber-500 text-white" : "bg-primary text-white")}>{row.pts}</Badge>
                      </div>
                    );
                  }) : (
                    <div className="py-12 text-center opacity-30"><p className="font-black uppercase text-sm">No scores recorded</p></div>
                  )}
                </div>
              </Card>
            </section>

            {/* Recent Matches */}
            {matches.length > 0 && (
              <section className="space-y-6">
                <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3"><Swords className="h-6 w-6 text-primary" /> Match Results</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matches.filter(m => m.isCompleted).slice(0, 10).map(m => {
                    const winner = m.scoreA > m.scoreB ? m.teamA : m.scoreB > m.scoreA ? m.teamB : null;
                    return (
                      <Card key={m.id} className="rounded-2xl border-none shadow-md overflow-hidden ring-1 ring-green-500/20 bg-green-50/20">
                        {m.date && <div className="px-4 py-2 bg-muted/30 border-b flex items-center gap-2 text-[9px] font-bold text-muted-foreground uppercase"><Clock className="h-3 w-3" /> {m.date} {m.time && `at ${m.time}`}</div>}
                        <div className="p-5">
                          <div className="grid grid-cols-7 items-center gap-4">
                            <div className="col-span-3 text-right">
                              <p className={cn("font-black text-xs uppercase truncate", winner === m.teamA && "text-green-600")}>{m.teamA}</p>
                              <p className="text-3xl font-black text-primary leading-none mt-1">{m.scoreA}</p>
                            </div>
                            <div className="col-span-1 flex items-center justify-center opacity-20 font-black text-[10px]">VS</div>
                            <div className="col-span-3">
                              <p className={cn("font-black text-xs uppercase truncate", winner === m.teamB && "text-green-600")}>{m.teamB}</p>
                              <p className="text-3xl font-black text-primary leading-none mt-1">{m.scoreB}</p>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-black uppercase tracking-tight">Enrolled Teams</h2>
              <div className="space-y-2">
                {teamNames.map((t, i) => (
                  <Card key={t} className="rounded-2xl border-none shadow-sm ring-1 ring-black/5 bg-white">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center font-black text-primary text-sm">{t[0]}</div>
                      <p className="font-black uppercase text-sm tracking-tight">{t}</p>
                    </CardContent>
                  </Card>
                ))}
                {teamNames.length === 0 && <div className="py-8 text-center opacity-30"><p className="text-xs font-black uppercase">No teams enrolled yet</p></div>}
              </div>
            </section>
          </aside>
        </div>
      </div>

      <footer className="mt-16 text-center">
        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.3em] opacity-40">The Squad League Hub &bull; Powered by The Squad</p>
      </footer>
    </div>
  );
}
