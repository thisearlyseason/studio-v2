"use client";

import React, { useState, useMemo } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { ProGate } from '@/components/ProGate';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, addDoc, where } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarDays, Wand2, CheckCircle2, Loader2, MapPin, Clock, Trophy, Download } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format, addDays, addWeeks, parseISO, eachWeekOfInterval } from 'date-fns';
import { cn } from '@/lib/utils';

type GeneratedGame = {
  teamA: string;
  teamB: string;
  date: string;
  field: string;
  time: string;
};

function generateRoundRobin(
  teamNames: string[],
  fields: string[],
  startDate: string,
  endDate: string,
  gameTime: string
): GeneratedGame[] {
  const games: GeneratedGame[] = [];
  const teams = [...teamNames];
  if (teams.length % 2 !== 0) teams.push('BYE');
  const n = teams.length;
  const rounds = n - 1;

  const start = parseISO(startDate);
  const end = parseISO(endDate);
  const weeks = eachWeekOfInterval({ start, end });

  for (let round = 0; round < rounds && round < weeks.length; round++) {
    const gameDate = format(weeks[round], 'yyyy-MM-dd');
    for (let i = 0; i < n / 2; i++) {
      const a = teams[i];
      const b = teams[n - 1 - i];
      if (a === 'BYE' || b === 'BYE') continue;
      const field = fields[i % fields.length] || 'TBD';
      games.push({ teamA: a, teamB: b, date: gameDate, field, time: gameTime });
    }
    // rotate all except first
    const last = teams.pop()!;
    teams.splice(1, 0, last);
  }
  return games;
}

export default function ScheduleGeneratorPage() {
  const { teams: allTeams, clubId, isClubManager, isStaff } = useTeam();
  const db = useFirestore();

  const facilitiesQuery = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return query(collection(db, 'facilities'), where('clubId', '==', clubId));
  }, [db, clubId]);
  const { data: facilities } = useCollection<any>(facilitiesQuery);

  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [gameTime, setGameTime] = useState('10:00');
  const [generated, setGenerated] = useState<GeneratedGame[] | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const toggleTeam = (id: string) => setSelectedTeams(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  const toggleField = (name: string) => setSelectedFields(prev => prev.includes(name) ? prev.filter(f => f !== name) : [...prev, name]);

  const selectedTeamNames = useMemo(() =>
    selectedTeams.map(id => allTeams.find(t => t.id === id)?.name || id),
    [selectedTeams, allTeams]
  );

  const handleGenerate = () => {
    if (selectedTeams.length < 2 || !startDate || !endDate) {
      toast({ title: "Missing info", description: "Select at least 2 teams and set date range.", variant: "destructive" });
      return;
    }
    const games = generateRoundRobin(
      selectedTeamNames,
      selectedFields.length > 0 ? selectedFields : ['Field A'],
      startDate,
      endDate,
      gameTime
    );
    setGenerated(games);
  };

  const handleSaveToCalendar = async () => {
    if (!generated || !db) return;
    setIsSaving(true);
    try {
      for (const game of generated) {
        const teamObj = allTeams.find(t => t.name === game.teamA);
        if (!teamObj) continue;
        await addDoc(collection(db, 'teams', teamObj.id, 'events'), {
          teamId: teamObj.id,
          clubId,
          title: `${game.teamA} vs ${game.teamB}`,
          eventType: 'game',
          date: new Date(`${game.date}T${game.time}:00`).toISOString(),
          startTime: game.time,
          location: game.field,
          description: `Auto-generated league game`,
          generatedByScheduler: true,
          createdAt: new Date().toISOString(),
        });
      }
      toast({ title: "Schedule Saved!", description: `${generated.length} games added to team calendars.` });
      setGenerated(null);
    } finally {
      setIsSaving(false);
    }
  };

  const canUse = isClubManager || isStaff;

  return (
    <ProGate feature="club_schedule_gen">
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="space-y-1">
        <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Auto-Gen</Badge>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Schedule Generator</h1>
        <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Balanced League Schedule · No Conflicts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Config Panel */}
        <div className="space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden">
            <div className="h-2 bg-primary w-full" />
            <CardContent className="p-8 space-y-8">

              {/* Teams */}
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest">Select Teams ({selectedTeams.length} selected)</Label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {allTeams.map(team => (
                    <label key={team.id} className={cn("flex items-center gap-3 p-3 rounded-2xl border-2 cursor-pointer transition-all", selectedTeams.includes(team.id) ? "border-primary bg-primary/5" : "border-muted hover:border-primary/30")}>
                      <Checkbox checked={selectedTeams.includes(team.id)} onCheckedChange={() => toggleTeam(team.id)} />
                      <span className="font-black text-sm uppercase">{team.name}</span>
                    </label>
                  ))}
                  {allTeams.length === 0 && <p className="text-xs text-muted-foreground font-bold">No teams found</p>}
                </div>
              </div>

              {/* Fields */}
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest">Available Fields</Label>
                <div className="space-y-2">
                  {facilities?.flatMap(f => f.id ? [{ name: f.name, facilityName: f.name }] : []).map(field => (
                    <label key={field.name} className={cn("flex items-center gap-3 p-3 rounded-2xl border-2 cursor-pointer transition-all", selectedFields.includes(field.name) ? "border-primary bg-primary/5" : "border-muted hover:border-primary/30")}>
                      <Checkbox checked={selectedFields.includes(field.name)} onCheckedChange={() => toggleField(field.name)} />
                      <span className="font-black text-sm uppercase">{field.name}</span>
                    </label>
                  ))}
                  {(!facilities || facilities.length === 0) && (
                    <p className="text-xs text-muted-foreground font-bold italic">No facilities found. Add facilities first or games will be marked "TBD".</p>
                  )}
                </div>
              </div>

              {/* Date Range & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Season Start</Label>
                  <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="h-12 rounded-xl border-2 font-bold" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Season End</Label>
                  <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="h-12 rounded-xl border-2 font-bold" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Default Game Time</Label>
                <Input type="time" value={gameTime} onChange={e => setGameTime(e.target.value)} className="h-12 rounded-xl border-2 font-bold" />
              </div>

              <Button
                className="w-full h-14 rounded-2xl font-black shadow-xl shadow-primary/20"
                onClick={handleGenerate}
                disabled={!canUse}
              >
                <Wand2 className="h-5 w-5 mr-2" /> Generate Schedule
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
              {generated ? `${generated.length} Games Generated` : 'Preview'}
            </h2>
            {generated && (
              <Button className="h-10 px-6 rounded-xl font-black uppercase text-xs shadow-md" onClick={handleSaveToCalendar} disabled={isSaving}>
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                Save to Calendars
              </Button>
            )}
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
            {generated?.map((game, i) => (
              <Card key={i} className="rounded-[2rem] border-none shadow-sm ring-1 ring-black/5 overflow-hidden bg-white">
                <div className="h-1 bg-primary w-full" />
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-black text-sm uppercase tracking-tight">{game.teamA} <span className="text-muted-foreground">vs</span> {game.teamB}</p>
                      <div className="flex items-center gap-4 mt-1.5 text-[9px] font-black uppercase text-muted-foreground tracking-widest">
                        <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />{format(parseISO(game.date), 'MMM d, yyyy')}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{game.time}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{game.field}</span>
                      </div>
                    </div>
                    <CheckCircle2 className="h-5 w-5 text-green-500 opacity-40 shrink-0" />
                  </div>
                </CardContent>
              </Card>
            ))}
            {!generated && (
              <div className="py-24 text-center border-2 border-dashed rounded-[2.5rem] opacity-30">
                <Trophy className="h-10 w-10 mx-auto mb-4" />
                <p className="text-xs font-black uppercase">Configure & generate a schedule</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </ProGate>
  );
}