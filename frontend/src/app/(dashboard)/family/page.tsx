"use client";

import React, { useState } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Home,
  Plus,
  Users,
  Shield,
  Calendar,
  Trophy,
  Loader2,
  UserPlus,
  Mail,
  Baby
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function FamilyPage() {
  const {
    user,
    myChildren,
    teams,
    registerChild,
    upgradeChildToLogin,
    joinTeamWithCode
  } = useTeam();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [selectedChild, setSelectedChild] = useState<any>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [joinCode, setJoinCode] = useState('');
  const [joinPosition] = useState('Player');
  const [isJoining, setIsJoining] = useState(false);

  const [upgradeEmail, setUpgradeEmail] = useState('');

  const handleAddChild = async () => {
    if (!firstName.trim() || !lastName.trim() || !dob) return;
    setIsAdding(true);
    try {
      await registerChild(firstName, lastName, dob);
      toast({ title: "Child Registered", description: `${firstName} ${lastName} has been added to your household.` });
      setFirstName('');
      setLastName('');
      setDob('');
      setIsAddOpen(false);
    } catch {
      toast({ title: "Registration Failed", variant: "destructive" });
    } finally {
      setIsAdding(false);
    }
  };

  const handleJoinTeam = async () => {
    if (!joinCode.trim() || !selectedChild) return;
    setIsJoining(true);
    try {
      const result = await joinTeamWithCode(joinCode, selectedChild.id, joinPosition);
      if (result) {
        toast({ title: "Team Joined", description: `${selectedChild.firstName} has been added to the team.` });
        setJoinCode('');
        setIsJoinOpen(false);
      }
    } catch {
      toast({ title: "Join Failed", variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  };

  const handleUpgrade = async () => {
    if (!upgradeEmail.trim() || !selectedChild) return;
    await upgradeChildToLogin(selectedChild.id, upgradeEmail);
    setUpgradeEmail('');
    setIsUpgradeOpen(false);
    toast({ title: "Activation Sent", description: `Login invite sent to ${upgradeEmail}` });
  };

  const childTeams = (child: any) => {
    const ids = child.joinedTeamIds || [];
    return teams.filter(t => ids.includes(t.id));
  };

  const totalMembers = myChildren.length + 1;

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Household Hub</Badge>
          <h1 data-testid="family-heading" className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Family</h1>
          <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Manage your household members and linked teams</p>
        </div>
        <Button data-testid="add-child-btn" onClick={() => setIsAddOpen(true)} className="h-14 px-8 rounded-2xl text-lg font-black shadow-xl shadow-primary/20">
          <Plus className="h-5 w-5 mr-2" /> Add Child
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Members', value: totalMembers, icon: Users, color: 'bg-primary text-white' },
          { label: 'Children', value: myChildren.length, icon: Baby, color: 'bg-black text-white' },
          { label: 'Linked Teams', value: myChildren.reduce((sum, c) => sum + (c.joinedTeamIds?.length || 0), 0), icon: Shield, color: 'bg-white ring-1 ring-black/10' },
          { label: 'Your Teams', value: teams.length, icon: Trophy, color: 'bg-primary/10' },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className={cn("rounded-[2.5rem] border-none shadow-md overflow-hidden", color)}>
            <CardContent className="p-6 space-y-2">
              <Icon className="h-8 w-8 opacity-30" />
              <p className="text-3xl font-black leading-none">{value}</p>
              <p className="text-[9px] font-black uppercase tracking-widest opacity-60">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-[2.5rem] border-none shadow-xl bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 -rotate-12 pointer-events-none">
          <Home className="h-48 w-48" />
        </div>
        <CardContent className="p-8 relative z-10">
          <div className="flex items-center gap-6">
            <Avatar className="h-16 w-16 rounded-2xl border-2 border-white/20 shadow-xl">
              <AvatarFallback className="bg-primary text-white font-black text-xl">{user?.name?.[0] || '?'}</AvatarFallback>
            </Avatar>
            <div>
              <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest mb-1">Guardian</Badge>
              <h2 className="text-2xl font-black uppercase tracking-tight">{user?.name || 'Guardian'}</h2>
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mt-1">{user?.email} &bull; {teams.length} teams</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Household Members</h2>
          <Badge variant="outline" className="text-[8px] font-black border-primary/20 text-primary">{myChildren.length} REGISTERED</Badge>
        </div>

        {myChildren.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myChildren.map((child) => {
              const cTeams = childTeams(child);
              return (
                <Card key={child.id} className="rounded-[2.5rem] border-none shadow-xl ring-1 ring-black/5 overflow-hidden hover:shadow-2xl transition-all group">
                  <div className="h-1.5 w-full bg-primary group-hover:bg-black transition-colors" />
                  <CardContent className="p-8 space-y-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-14 w-14 rounded-2xl border-2 border-primary/10 shadow-inner">
                          <AvatarFallback className="bg-primary/10 text-primary font-black text-lg">{child.firstName[0]}{child.lastName[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-xl font-black uppercase tracking-tight leading-none">{child.firstName} {child.lastName}</h3>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                            <Calendar className="inline h-3 w-3 mr-1" />Born {new Date(child.dateOfBirth).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {child.isMinor && <Badge variant="outline" className="text-[8px] font-black uppercase border-amber-500/30 text-amber-600">Minor</Badge>}
                        {child.hasLogin ? (
                          <Badge className="bg-green-500 text-white border-none text-[8px] font-black">Active Login</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[8px] font-black border-muted-foreground/30">No Login</Badge>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Linked Teams</p>
                      {cTeams.length > 0 ? cTeams.map(t => (
                        <div key={t.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                          <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-primary" />
                            <span className="text-xs font-black uppercase">{t.name}</span>
                          </div>
                          {t.isPro && <Badge className="bg-amber-500 text-white border-none text-[7px] font-black h-4 px-1">PRO</Badge>}
                        </div>
                      )) : (
                        <p className="text-[10px] font-bold text-muted-foreground italic">Not linked to any team yet</p>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" className="flex-1 h-10 rounded-xl font-black uppercase text-[9px] tracking-widest" onClick={() => { setSelectedChild(child); setIsJoinOpen(true); }} data-testid={`join-team-${child.id}`}>
                        <UserPlus className="h-3 w-3 mr-1.5" /> Join Team
                      </Button>
                      {!child.hasLogin && (
                        <Button variant="outline" className="flex-1 h-10 rounded-xl font-black uppercase text-[9px] tracking-widest border-primary/20 text-primary hover:bg-primary hover:text-white" onClick={() => { setSelectedChild(child); setIsUpgradeOpen(true); }} data-testid={`upgrade-${child.id}`}>
                          <Mail className="h-3 w-3 mr-1.5" /> Activate Login
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="py-20 text-center bg-muted/10 rounded-[3rem] border-2 border-dashed space-y-4 opacity-40">
            <Baby className="h-12 w-12 mx-auto" />
            <p className="text-sm font-black uppercase tracking-widest">No children registered yet</p>
            <p className="text-xs font-bold text-muted-foreground">Add a child to manage their team memberships and activities.</p>
          </div>
        )}
      </div>

      {/* Add Child Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md overflow-hidden p-0">
          <div className="h-2 bg-primary w-full" />
          <div className="p-8 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Register Child</DialogTitle>
              <DialogDescription className="font-bold text-primary uppercase tracking-widest text-[10px]">Add a minor to your household</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">First Name</Label>
                  <Input data-testid="child-first-name" value={firstName} onChange={e => setFirstName(e.target.value)} className="h-12 rounded-xl font-bold border-2" placeholder="Jordan" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Last Name</Label>
                  <Input data-testid="child-last-name" value={lastName} onChange={e => setLastName(e.target.value)} className="h-12 rounded-xl font-bold border-2" placeholder="Smith" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Date of Birth</Label>
                <Input data-testid="child-dob" type="date" value={dob} onChange={e => setDob(e.target.value)} className="h-12 rounded-xl font-bold border-2" />
              </div>
            </div>
            <DialogFooter>
              <Button data-testid="register-child-submit" className="w-full h-14 rounded-2xl text-lg font-black shadow-xl" onClick={handleAddChild} disabled={isAdding || !firstName.trim() || !lastName.trim() || !dob}>
                {isAdding ? <Loader2 className="h-5 w-5 animate-spin" /> : "Register Child"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Join Team Dialog */}
      <Dialog open={isJoinOpen} onOpenChange={setIsJoinOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md overflow-hidden p-0">
          <div className="h-2 bg-primary w-full" />
          <div className="p-8 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Join Team</DialogTitle>
              <DialogDescription className="font-bold text-primary uppercase tracking-widest text-[10px]">
                {selectedChild ? `Joining as ${selectedChild.firstName} ${selectedChild.lastName}` : 'Select child'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Squad Code</Label>
                <Input data-testid="join-code-input" value={joinCode} onChange={e => setJoinCode(e.target.value)} placeholder="Enter team code" className="h-12 rounded-xl font-bold border-2 uppercase" />
              </div>
            </div>
            <DialogFooter>
              <Button data-testid="join-team-submit" className="w-full h-14 rounded-2xl text-lg font-black shadow-xl" onClick={handleJoinTeam} disabled={isJoining || !joinCode.trim()}>
                {isJoining ? <Loader2 className="h-5 w-5 animate-spin" /> : "Join Squad"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Upgrade Login Dialog */}
      <Dialog open={isUpgradeOpen} onOpenChange={setIsUpgradeOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md overflow-hidden p-0">
          <div className="h-2 bg-primary w-full" />
          <div className="p-8 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight">Activate Login</DialogTitle>
              <DialogDescription className="font-bold text-primary uppercase tracking-widest text-[10px]">
                {selectedChild ? `Sending invite for ${selectedChild.firstName}` : 'Select child'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Email Address</Label>
                <Input data-testid="upgrade-email" type="email" value={upgradeEmail} onChange={e => setUpgradeEmail(e.target.value)} placeholder="child@email.com" className="h-12 rounded-xl font-bold border-2" />
              </div>
              <div className="p-4 bg-primary/5 rounded-xl border-2 border-dashed border-primary/20">
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">
                  An activation email will be sent to create their own login. They'll be able to view schedules, chat with the team, and see their stats independently.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button data-testid="send-invite-submit" className="w-full h-14 rounded-2xl text-lg font-black shadow-xl" onClick={handleUpgrade} disabled={!upgradeEmail.trim()}>
                Send Activation
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
