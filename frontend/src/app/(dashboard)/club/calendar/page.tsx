"use client";

import React, { useState, useMemo } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { ProGate } from '@/components/ProGate';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, where, orderBy } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Clock, Loader2, Filter } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, isToday, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

const EVENT_COLORS: Record<string, string> = {
  game: 'bg-primary',
  practice: 'bg-emerald-500',
  tournament: 'bg-black',
  meeting: 'bg-amber-500',
  other: 'bg-slate-500',
};

export default function ClubCalendarPage() {
  const { teams, clubId, isClubManager } = useTeam();
  const db = useFirestore();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [filterTeam, setFilterTeam] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const eventsQuery = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return query(
      collectionGroup(db, 'events'),
      where('clubId', '==', clubId),
      orderBy('date', 'asc')
    );
  }, [db, clubId]);

  const { data: allEvents, isLoading } = useCollection<any>(eventsQuery);

  const filteredEvents = useMemo(() => {
    if (!allEvents) return [];
    return allEvents.filter(e => {
      if (filterTeam !== 'all' && e.teamId !== filterTeam) return false;
      if (filterType !== 'all' && e.eventType !== filterType) return false;
      return true;
    });
  }, [allEvents, filterTeam, filterType]);

  const days = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const selectedDayEvents = useMemo(() => {
    if (!selectedDay) return [];
    return filteredEvents.filter(e => isSameDay(parseISO(e.date), selectedDay));
  }, [filteredEvents, selectedDay]);

  const getEventsForDay = (day: Date) =>
    filteredEvents.filter(e => {
      try { return isSameDay(parseISO(e.date), day); } catch { return false; }
    });

  const getTeamName = (teamId: string) => teams.find(t => t.id === teamId)?.name || 'Unknown Squad';

  // Pad start of grid
  const firstDayOfWeek = days[0]?.getDay() || 0;
  const paddingDays = Array(firstDayOfWeek).fill(null);

  return (
    <ProGate feature="club_calendar">
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Cross-Squad View</Badge>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Club Calendar</h1>
          <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">All Teams · All Events</p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <Select value={filterTeam} onValueChange={setFilterTeam}>
            <SelectTrigger className="h-10 w-44 rounded-xl font-bold text-xs border-2">
              <SelectValue placeholder="All Teams" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">All Teams</SelectItem>
              {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-10 w-40 rounded-xl font-bold text-xs border-2">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="game">Games</SelectItem>
              <SelectItem value="practice">Practices</SelectItem>
              <SelectItem value="tournament">Tournaments</SelectItem>
              <SelectItem value="meeting">Meetings</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar Grid */}
        <div className="lg:col-span-2">
          <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden">
            <div className="p-6 border-b flex items-center justify-between">
              <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-lg font-black uppercase tracking-widest">{format(currentDate, 'MMMM yyyy')}</h2>
              <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
            <CardContent className="p-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-primary opacity-30" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-7 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                      <div key={d} className="text-center text-[9px] font-black uppercase text-muted-foreground py-2">{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {paddingDays.map((_, i) => <div key={`pad-${i}`} />)}
                    {days.map(day => {
                      const dayEvents = getEventsForDay(day);
                      const isSelected = selectedDay && isSameDay(day, selectedDay);
                      return (
                        <button
                          key={day.toISOString()}
                          onClick={() => setSelectedDay(isSameDay(day, selectedDay ?? new Date(0)) ? null : day)}
                          className={cn(
                            "relative h-12 rounded-2xl flex flex-col items-center justify-start pt-1.5 transition-all hover:bg-muted/50",
                            isToday(day) && "ring-2 ring-primary/30",
                            isSelected && "bg-primary text-white hover:bg-primary/90",
                            !isSameMonth(day, currentDate) && "opacity-30"
                          )}
                        >
                          <span className={cn("text-xs font-black leading-none", isSelected ? "text-white" : isToday(day) ? "text-primary" : "")}>{format(day, 'd')}</span>
                          {dayEvents.length > 0 && (
                            <div className="flex gap-0.5 mt-1 flex-wrap justify-center max-w-[40px]">
                              {dayEvents.slice(0, 3).map((e, i) => (
                                <div key={i} className={cn("h-1.5 w-1.5 rounded-full", isSelected ? "bg-white" : EVENT_COLORS[e.eventType || 'other'] || 'bg-primary')} />
                              ))}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 px-2 mt-4">
            {Object.entries(EVENT_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-2">
                <div className={cn("h-2.5 w-2.5 rounded-full", color)} />
                <span className="text-[9px] font-black uppercase text-muted-foreground">{type}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Event List Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
              {selectedDay ? format(selectedDay, 'MMMM d') : 'Select a day'}
            </h3>
            <Badge variant="outline" className="font-black text-[9px] uppercase">{selectedDayEvents.length} events</Badge>
          </div>

          {selectedDayEvents.length > 0 ? selectedDayEvents.map(event => (
            <Card key={event.id} className="rounded-[2rem] border-none shadow-sm ring-1 ring-black/5 overflow-hidden bg-white hover:shadow-md transition-all">
              <div className={cn("h-1.5 w-full", EVENT_COLORS[event.eventType || 'other'])} />
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-black uppercase text-sm tracking-tight leading-tight">{event.title}</h4>
                  <Badge variant="outline" className="text-[8px] font-black uppercase shrink-0 border-primary/20 text-primary">{event.eventType || 'event'}</Badge>
                </div>
                <div className="space-y-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  <div className="flex items-center gap-2"><Clock className="h-3 w-3" />{event.startTime || 'TBD'}</div>
                  {event.location && <div className="flex items-center gap-2"><MapPin className="h-3 w-3" />{event.location}</div>}
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary/40" />
                    {getTeamName(event.teamId)}
                  </div>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="py-16 text-center border-2 border-dashed rounded-[2.5rem] opacity-30">
              <Calendar className="h-8 w-8 mx-auto mb-3" />
              <p className="text-xs font-black uppercase">{selectedDay ? 'No events this day' : 'Pick a date'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  </ProGate>
  );
}