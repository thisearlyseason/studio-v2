"use client";

import React, { useState, useEffect } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { ProGate } from '@/components/ProGate';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Palette, Save, Eye, Building, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type BrandingConfig = {
  clubName: string;
  tagline: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  emailHeader: string;
  website: string;
};

const DEFAULT_BRAND: BrandingConfig = {
  clubName: '',
  tagline: 'Official Club Platform',
  logoUrl: '',
  primaryColor: '#ef4444',
  secondaryColor: '#000000',
  emailHeader: '',
  website: '',
};

const PRESET_COLORS = [
  { name: 'Red', primary: '#ef4444', secondary: '#000000' },
  { name: 'Blue', primary: '#3b82f6', secondary: '#1e3a5f' },
  { name: 'Green', primary: '#22c55e', secondary: '#14532d' },
  { name: 'Purple', primary: '#8b5cf6', secondary: '#1e1b4b' },
  { name: 'Orange', primary: '#f97316', secondary: '#431407' },
  { name: 'Black', primary: '#000000', secondary: '#374151' },
];

export default function BrandingPage() {
  const { clubId, isClubManager } = useTeam();
  const db = useFirestore();

  const brandingRef = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return doc(db, 'organizations', clubId);
  }, [db, clubId]);

  const { data: orgData, isLoading } = useDoc<any>(brandingRef);

  const [brand, setBrand] = useState<BrandingConfig>(DEFAULT_BRAND);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (orgData?.branding) {
      setBrand({ ...DEFAULT_BRAND, ...orgData.branding });
    } else if (orgData?.name) {
      setBrand(b => ({ ...b, clubName: orgData.name }));
    }
  }, [orgData]);

  const handleSave = async () => {
    if (!db || !clubId) return;
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'organizations', clubId), { branding: brand }, { merge: true });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      toast({ title: "Branding Saved", description: "Your club branding has been updated." });
    } finally {
      setIsSaving(false);
    }
  };

  const update = (key: keyof BrandingConfig, value: string) => setBrand(b => ({ ...b, [key]: value }));

  return (
    <ProGate feature="club_branding" tier="elite_league">
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Identity System</Badge>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Branding</h1>
          <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Club Logo, Colors & Identity</p>
        </div>
        <Button
          className="h-14 px-8 rounded-2xl font-black shadow-xl shadow-primary/20"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : saved ? <CheckCircle2 className="h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />}
          {saved ? 'Saved!' : 'Save Branding'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Config Panel */}
        <div className="space-y-8">
          <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden">
            <div className="h-2 w-full" style={{ backgroundColor: brand.primaryColor }} />
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3">
                <Building className="h-5 w-5 text-primary" />
                <h2 className="text-xs font-black uppercase tracking-widest">Club Identity</h2>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Club Name</Label>
                  <Input value={brand.clubName} onChange={e => update('clubName', e.target.value)} placeholder="e.g. Eastside Athletic Club" className="h-12 rounded-xl border-2 font-bold" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Tagline</Label>
                  <Input value={brand.tagline} onChange={e => update('tagline', e.target.value)} placeholder="e.g. Developing Champions Since 2010" className="h-12 rounded-xl border-2 font-bold" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Logo URL</Label>
                  <Input value={brand.logoUrl} onChange={e => update('logoUrl', e.target.value)} placeholder="https://..." className="h-12 rounded-xl border-2 font-bold" />
                  <p className="text-[9px] text-muted-foreground italic">Paste a hosted image URL (e.g. from Google Drive, Cloudinary)</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Website</Label>
                  <Input value={brand.website} onChange={e => update('website', e.target.value)} placeholder="https://yourclub.com" className="h-12 rounded-xl border-2 font-bold" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-3">
                <Palette className="h-5 w-5 text-primary" />
                <h2 className="text-xs font-black uppercase tracking-widest">Color System</h2>
              </div>

              {/* Presets */}
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest">Color Presets</Label>
                <div className="flex flex-wrap gap-3">
                  {PRESET_COLORS.map(preset => (
                    <button
                      key={preset.name}
                      onClick={() => { update('primaryColor', preset.primary); update('secondaryColor', preset.secondary); }}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 transition-all",
                        brand.primaryColor === preset.primary ? "border-black shadow-lg" : "border-transparent hover:border-black/20"
                      )}
                    >
                      <div className="h-5 w-5 rounded-lg border shadow-sm" style={{ backgroundColor: preset.primary }} />
                      <span className="text-[9px] font-black uppercase">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Primary Color</Label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={brand.primaryColor} onChange={e => update('primaryColor', e.target.value)} className="h-12 w-16 rounded-xl border-2 cursor-pointer" />
                    <Input value={brand.primaryColor} onChange={e => update('primaryColor', e.target.value)} className="h-12 rounded-xl border-2 font-black font-mono" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Secondary Color</Label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={brand.secondaryColor} onChange={e => update('secondaryColor', e.target.value)} className="h-12 w-16 rounded-xl border-2 cursor-pointer" />
                    <Input value={brand.secondaryColor} onChange={e => update('secondaryColor', e.target.value)} className="h-12 rounded-xl border-2 font-black font-mono" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Email Header Message</Label>
                <Input value={brand.emailHeader} onChange={e => update('emailHeader', e.target.value)} placeholder="e.g. Official communication from Eastside AC" className="h-12 rounded-xl border-2 font-bold" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Preview */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 px-1">
            <Eye className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Live Preview</h2>
          </div>

          <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden ring-1 ring-black/10">
            {/* Header */}
            <div className="p-8" style={{ backgroundColor: brand.secondaryColor }}>
              <div className="flex items-center gap-4">
                {brand.logoUrl ? (
                  <img src={brand.logoUrl} alt="Logo" className="h-14 w-14 rounded-2xl object-cover border-2 border-white/20" onError={e => (e.currentTarget.style.display = 'none')} />
                ) : (
                  <div className="h-14 w-14 rounded-2xl flex items-center justify-center text-white text-2xl font-black" style={{ backgroundColor: brand.primaryColor }}>
                    {(brand.clubName || 'C')[0]}
                  </div>
                )}
                <div>
                  <p className="text-xl font-black text-white uppercase tracking-tight">{brand.clubName || 'Your Club Name'}</p>
                  <p className="text-[10px] font-bold opacity-60 text-white uppercase tracking-widest">{brand.tagline}</p>
                </div>
              </div>
            </div>

            {/* Body Preview */}
            <CardContent className="p-8 space-y-6 bg-white">
              <div className="space-y-3">
                <div className="h-2 rounded-full w-full" style={{ backgroundColor: brand.primaryColor }} />
                <div className="space-y-2">
                  <div className="h-5 rounded-xl w-3/4" style={{ backgroundColor: brand.primaryColor, opacity: 0.15 }} />
                  <div className="h-3 rounded-xl w-1/2 bg-muted" />
                  <div className="h-3 rounded-xl w-2/3 bg-muted" />
                </div>
              </div>
              <button className="w-full h-12 rounded-2xl text-white font-black text-xs uppercase shadow-lg" style={{ backgroundColor: brand.primaryColor }}>
                View Schedule
              </button>
              {brand.emailHeader && (
                <p className="text-[10px] text-center text-muted-foreground italic font-medium border-t pt-4">{brand.emailHeader}</p>
              )}
              {brand.website && (
                <p className="text-[10px] text-center font-black uppercase tracking-widest" style={{ color: brand.primaryColor }}>{brand.website}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </ProGate>
  );
}