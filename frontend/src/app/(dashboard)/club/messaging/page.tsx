"use client";

import React, { useState } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { ProGate } from '@/components/ProGate';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, addDoc, orderBy, where, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Megaphone, Send, Users, Clock, CheckCircle2, Loader2, Bell, Zap } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const RECIPIENT_OPTIONS = [
  { value: 'all', label: 'Entire Club', desc: 'All teams & members' },
  { value: 'coaches', label: 'Coaches Only', desc: 'Staff & admins' },
  { value: 'parents', label: 'Parents Only', desc: 'Guardian accounts' },
  { value: 'players', label: 'Players Only', desc: 'Active player accounts' },
];

const TRIGGER_OPTIONS = [
  { value: 'manual', label: 'Send Now', icon: Send },
  { value: 'upcoming_game', label: 'Before Game', icon: Bell },
  { value: 'upcoming_practice', label: 'Before Practice', icon: Bell },
  { value: 'schedule_change', label: 'Schedule Change', icon: Zap },
  { value: 'payment_overdue', label: 'Payment Overdue', icon: Zap },
];

export default function MessagingPage() {
  const { teams, clubId, isClubManager, isStaff, user } = useTeam();
  const db = useFirestore();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [recipients, setRecipients] = useState('all');
  const [targetTeam, setTargetTeam] = useState('all');
  const [trigger, setTrigger] = useState('manual');
  const [isSending, setIsSending] = useState(false);

  const historyQuery = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return query(
      collection(db, 'clubMessages'),
      where('clubId', '==', clubId),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
  }, [db, clubId]);

  const { data: history } = useCollection<any>(historyQuery);

  const handleSend = async () => {
    if (!title.trim() || !body.trim() || !db || !clubId) return;
    setIsSending(true);
    try {
      const msg = {
        clubId,
        title,
        body,
        recipients,
        targetTeam,
        trigger,
        sentBy: user?.id,
        sentByName: user?.name,
        createdAt: new Date().toISOString(),
        status: 'sent',
      };
      await addDoc(collection(db, 'clubMessages'), msg);

      // Also create alerts for targeted teams
      const targetTeams = targetTeam === 'all' ? teams : teams.filter(t => t.id === targetTeam);
      for (const team of targetTeams) {
        await addDoc(collection(db, 'teams', team.id, 'alerts'), {
          teamId: team.id,
          clubId,
          title,
          message: body,
          type: 'club_broadcast',
          createdAt: new Date().toISOString(),
          createdBy: user?.id,
        });
      }

      setTitle('');
      setBody('');
      toast({ title: "Message Sent", description: `Broadcast delivered to ${targetTeams.length} team(s).` });
    } catch (e) {
      toast({ title: "Send Failed", variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  const canMessage = isClubManager || isStaff;

  return (
    <ProGate feature="club_messaging">
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="space-y-1">
        <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Broadcast Center</Badge>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Messaging</h1>
        <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Automated & Manual Broadcasts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Compose Panel */}
        <div className="lg:col-span-3 space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground px-1">Compose Broadcast</h2>

          <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden">
            <div className="h-2 bg-primary w-full" />
            <CardContent className="p-8 space-y-6">
              {/* Trigger Select */}
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Send Mode</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TRIGGER_OPTIONS.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setTrigger(value)}
                      className={cn(
                        "p-3 rounded-2xl border-2 text-left transition-all",
                        trigger === value ? "border-primary bg-primary/5" : "border-muted hover:border-primary/30"
                      )}
                    >
                      <Icon className={cn("h-4 w-4 mb-1.5", trigger === value ? "text-primary" : "text-muted-foreground")} />
                      <p className={cn("text-[9px] font-black uppercase tracking-widest leading-tight", trigger === value ? "text-primary" : "text-muted-foreground")}>{label}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recipients */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Recipients</Label>
                  <Select value={recipients} onValueChange={setRecipients}>
                    <SelectTrigger className="h-12 rounded-xl border-2 font-bold text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {RECIPIENT_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Target Team</Label>
                  <Select value={targetTeam} onValueChange={setTargetTeam}>
                    <SelectTrigger className="h-12 rounded-xl border-2 font-bold text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="all">All Teams</SelectItem>
                      {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Subject / Title *</Label>
                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Game tomorrow - 7PM kickoff" className="h-12 rounded-xl border-2 font-bold" />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Message *</Label>
                <Textarea
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  placeholder="Write your message here..."
                  className="rounded-xl border-2 font-medium min-h-[120px]"
                />
              </div>

              <Button
                className="w-full h-14 rounded-2xl font-black text-sm uppercase shadow-xl shadow-primary/20"
                onClick={handleSend}
                disabled={isSending || !title.trim() || !body.trim() || !canMessage}
              >
                {isSending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Send className="h-5 w-5 mr-2" />}
                {trigger === 'manual' ? 'Send Broadcast' : 'Schedule Automation'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* History */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground px-1">Sent History</h2>
          <div className="space-y-3">
            {history?.map(msg => (
              <Card key={msg.id} className="rounded-[2rem] border-none shadow-sm ring-1 ring-black/5 overflow-hidden bg-white">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-black text-sm uppercase leading-tight truncate">{msg.title}</h4>
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-2">{msg.body}</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">{msg.recipients}</Badge>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      {format(new Date(msg.createdAt), 'MMM d, p')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {(!history || history.length === 0) && (
              <div className="py-16 text-center border-2 border-dashed rounded-[2.5rem] opacity-30">
                <Megaphone className="h-8 w-8 mx-auto mb-3" />
                <p className="text-xs font-black uppercase">No broadcasts yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </ProGate>
  );
}