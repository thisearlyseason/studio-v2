"use client";

import React, { useMemo } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { ProGate } from '@/components/ProGate';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collectionGroup, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, DollarSign, Trophy, Calendar, Activity, Loader2 } from 'lucide-react';
import { format, subMonths, parseISO, isSameMonth } from 'date-fns';

const COLORS = ['hsl(var(--primary))', '#22c55e', '#f59e0b', '#3b82f6', '#8b5cf6'];

export default function ReportsPage() {
  const { teams, members, clubId, isClubManager } = useTeam();
  const db = useFirestore();

  const eventsQuery = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return query(collectionGroup(db, 'events'), where('clubId', '==', clubId), limit(200));
  }, [db, clubId]);

  const allMembersQuery = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return query(collectionGroup(db, 'members'), where('clubId', '==', clubId), limit(500));
  }, [db, clubId]);

  const tourneysQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'tournaments'), limit(50));
  }, [db]);

  const { data: allEvents, isLoading: eventsLoading } = useCollection<any>(eventsQuery);
  const { data: allMembers, isLoading: membersLoading } = useCollection<any>(allMembersQuery);
  const { data: tournaments } = useCollection<any>(tourneysQuery);

  const isLoading = eventsLoading || membersLoading;

  // Team members breakdown
  const teamMemberData = useMemo(() =>
    teams.slice(0, 8).map(t => ({
      name: t.name.length > 12 ? t.name.slice(0, 12) + '…' : t.name,
      members: allMembers?.filter(m => m.teamId === t.id).length || 0,
    })),
    [teams, allMembers]
  );

  // Monthly event trends (last 6 months)
  const eventTrendData = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => subMonths(new Date(), 5 - i));
    return months.map(m => ({
      month: format(m, 'MMM'),
      events: allEvents?.filter(e => { try { return isSameMonth(parseISO(e.date), m); } catch { return false; } }).length || 0,
    }));
  }, [allEvents]);

  // Event type distribution
  const eventTypeData = useMemo(() => {
    if (!allEvents) return [];
    const counts: Record<string, number> = {};
    allEvents.forEach(e => { const t = e.eventType || 'other'; counts[t] = (counts[t] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
  }, [allEvents]);

  // Revenue (outstanding balances)
  const totalRevenue = useMemo(() =>
    allMembers?.reduce((sum, m) => sum + (m.amountOwed || 0), 0) || 0,
    [allMembers]
  );

  const stats = [
    { label: 'Total Teams', value: teams.length, icon: Trophy, color: 'bg-primary text-white' },
    { label: 'Total Members', value: allMembers?.length || 0, icon: Users, color: 'bg-black text-white' },
    { label: 'Events This Month', value: allEvents?.filter(e => { try { return isSameMonth(parseISO(e.date), new Date()); } catch { return false; } }).length || 0, icon: Calendar, color: 'bg-white ring-1 ring-black/10' },
    { label: 'Outstanding ($)', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-primary/10' },
  ];

  return (
    <ProGate feature="club_reports">
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="space-y-1">
        <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Intelligence Hub</Badge>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Reports</h1>
        <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Club-Wide Analytics</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary opacity-30" />
        </div>
      ) : (
        <div className="space-y-10">
          {/* KPI Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map(({ label, value, icon: Icon, color }) => (
              <Card key={label} className={`rounded-[2.5rem] border-none shadow-md overflow-hidden ${color}`}>
                <CardContent className="p-6 space-y-2">
                  <Icon className="h-8 w-8 opacity-30" />
                  <p className="text-3xl font-black leading-none">{value}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-60">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Event Trend */}
            <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5">
              <CardHeader className="p-8 pb-2">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <CardTitle className="text-sm font-black uppercase tracking-widest">Event Trend (6 Months)</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-4">
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={eventTrendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase' }} />
                    <YAxis tick={{ fontSize: 10, fontWeight: 900 }} />
                    <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)', fontSize: 11, fontWeight: 700 }} />
                    <Line type="monotone" dataKey="events" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ fill: 'hsl(var(--primary))', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Team Member Distribution */}
            <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5">
              <CardHeader className="p-8 pb-2">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <CardTitle className="text-sm font-black uppercase tracking-widest">Members by Team</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-4">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={teamMemberData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 900 }} />
                    <YAxis tick={{ fontSize: 10, fontWeight: 900 }} />
                    <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)', fontSize: 11, fontWeight: 700 }} />
                    <Bar dataKey="members" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Event Type Distribution */}
            <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5">
              <CardHeader className="p-8 pb-2">
                <div className="flex items-center gap-3">
                  <Activity className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xs font-black uppercase tracking-widest">Event Types</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-4">
                {eventTypeData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={160}>
                      <PieChart>
                        <Pie data={eventTypeData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value">
                          {eventTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', fontSize: 11, fontWeight: 700 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap gap-2 mt-4 justify-center">
                      {eventTypeData.map((item, i) => (
                        <div key={item.name} className="flex items-center gap-1.5">
                          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-[9px] font-black uppercase">{item.name} ({item.value})</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="py-10 text-center opacity-30"><p className="text-xs font-black uppercase">No events data</p></div>
                )}
              </CardContent>
            </Card>

            {/* Tournament Summary */}
            <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 lg:col-span-2">
              <CardHeader className="p-8 pb-2">
                <div className="flex items-center gap-3">
                  <Trophy className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xs font-black uppercase tracking-widest">Tournament Participation</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-4 space-y-3">
                {tournaments?.slice(0, 5).map(t => (
                  <div key={t.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border">
                    <div>
                      <p className="font-black text-sm uppercase">{t.name}</p>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{t.format?.replace('_', ' ')} · {t.teams?.length || 0} teams</p>
                    </div>
                    <Badge className={`border-none font-black text-[8px] uppercase ${t.status === 'active' ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'}`}>{t.status}</Badge>
                  </div>
                ))}
                {(!tournaments || tournaments.length === 0) && (
                  <div className="py-10 text-center opacity-30"><p className="text-xs font-black uppercase">No tournaments yet</p></div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  </ProGate>
  );
}