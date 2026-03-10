"use client";

import React, { useEffect, useState } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, Zap, Crown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type GateTier = 'pro' | 'elite_league';

interface ProGateProps {
  feature: string;
  tier?: GateTier;
  children: React.ReactNode;
}

const TIER_CONFIG: Record<GateTier, {
  label: string; badge: string; icon: React.ElementType;
  headline: string; description: string; buttonLabel: string;
  accentClass: string; badgeClass: string;
}> = {
  pro: {
    label: 'Squad Pro', badge: 'Pro Feature', icon: Zap,
    headline: 'Upgrade to Squad Pro',
    description: 'Available on Squad Pro and above — unlock advanced club tools, full roster management, analytics, and more.',
    buttonLabel: 'Upgrade to Pro',
    accentClass: 'from-primary/10 to-transparent', badgeClass: 'bg-primary/10 text-primary',
  },
  elite_league: {
    label: 'Elite League', badge: 'Elite League', icon: Crown,
    headline: 'Elite League Required',
    description: 'Exclusive to the Elite League plan — the master hub for league operators with white-label branding and unlimited teams.',
    buttonLabel: 'Upgrade to Elite League',
    accentClass: 'from-amber-500/10 to-transparent', badgeClass: 'bg-amber-500/10 text-amber-600',
  },
};

/**
 * ProGate — subscription check wrapper.
 *
 * Loading: shows spinner while BOTH user profile AND activeTeam are null.
 * Falls back to upgrade gate after 6 s if Firestore never loads (safety net).
 * Once either user profile or activeTeam loads, hasFeature() decides access.
 */
export function ProGate({ feature, tier = 'pro', children }: ProGateProps) {
  const { hasFeature, purchasePro, user, activeTeam } = useTeam();
  const [timedOut, setTimedOut] = useState(false);

  const isContextLoading = user === null && activeTeam === null;

  useEffect(() => {
    if (!isContextLoading) { setTimedOut(false); return; }
    const t = setTimeout(() => setTimedOut(true), 6000);
    return () => clearTimeout(t);
  }, [isContextLoading]);

  if (isContextLoading && !timedOut) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-30" />
      </div>
    );
  }

  if (hasFeature(feature)) return <>{children}</>;

  const config = TIER_CONFIG[tier];
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-20 animate-in fade-in duration-500">
      <div className={cn(
        "relative w-full max-w-lg rounded-[3rem] overflow-hidden border-none shadow-2xl ring-1 ring-black/5 bg-gradient-to-b",
        config.accentClass
      )}>
        <div className={cn("h-2 w-full", tier === 'elite_league' ? "bg-amber-500" : "bg-primary")} />
        <div className="p-12 flex flex-col items-center text-center space-y-8">

          <div className={cn("p-5 rounded-[2rem] ring-1 ring-black/5", tier === 'elite_league' ? "bg-amber-50" : "bg-primary/5")}>
            <Icon className={cn("h-10 w-10", tier === 'elite_league' ? "text-amber-500" : "text-primary")} />
          </div>

          <Badge className={cn("border-none font-black uppercase text-[9px] tracking-widest h-7 px-4", config.badgeClass)}>
            {config.badge}
          </Badge>

          <div className="space-y-3">
            <h2 className="text-3xl font-black uppercase tracking-tighter leading-none">{config.headline}</h2>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed max-w-sm">{config.description}</p>
          </div>

          <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-black/5 ring-1 ring-black/10 w-full justify-center">
            <Lock className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">
              Available on {config.label} +
            </span>
          </div>

          <Button
            data-testid="upgrade-plan-btn"
            className={cn(
              "w-full h-14 rounded-2xl font-black text-sm uppercase shadow-xl",
              tier === 'elite_league'
                ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-white"
                : "shadow-primary/20"
            )}
            onClick={purchasePro}
          >
            <Icon className="h-5 w-5 mr-2" />
            {config.buttonLabel}
          </Button>

          <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
            No commitment · Cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
}
