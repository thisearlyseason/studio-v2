"use client";

import React, { useState } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { ProGate } from '@/components/ProGate';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, where } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { MapPin, Plus, Building2, Trash2, ChevronRight, Loader2, LayoutGrid } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function FacilitiesPage() {
  const { clubId, isClubManager, isStaff } = useTeam();
  const db = useFirestore();

  const facilitiesQuery = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return query(collection(db, 'facilities'), where('clubId', '==', clubId));
  }, [db, clubId]);

  const { data: facilities, isLoading } = useCollection<any>(facilitiesQuery);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isFieldOpen, setIsFieldOpen] = useState(false);
  const [activeFacilityId, setActiveFacilityId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', address: '', notes: '' });
  const [fieldName, setFieldName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Load fields for active facility
  const fieldsQuery = useMemoFirebase(() => {
    if (!db || !activeFacilityId) return null;
    return query(collection(db, 'facilities', activeFacilityId, 'fields'));
  }, [db, activeFacilityId]);
  const { data: fields } = useCollection<any>(fieldsQuery);

  const canManage = isClubManager || isStaff;

  const handleCreate = async () => {
    if (!form.name.trim() || !db || !clubId) return;
    setIsSaving(true);
    await addDoc(collection(db, 'facilities'), {
      clubId,
      name: form.name,
      address: form.address,
      notes: form.notes,
      createdAt: new Date().toISOString(),
    });
    setForm({ name: '', address: '', notes: '' });
    setIsCreateOpen(false);
    setIsSaving(false);
    toast({ title: "Facility Created" });
  };

  const handleAddField = async () => {
    if (!fieldName.trim() || !db || !activeFacilityId) return;
    setIsSaving(true);
    await addDoc(collection(db, 'facilities', activeFacilityId, 'fields'), {
      facilityId: activeFacilityId,
      name: fieldName,
      createdAt: new Date().toISOString(),
    });
    setFieldName('');
    setIsFieldOpen(false);
    setIsSaving(false);
    toast({ title: "Field Added" });
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    await deleteDoc(doc(db, 'facilities', id));
    toast({ title: "Facility Removed" });
  };

  return (
    <ProGate feature="club_facilities">
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">Club Infrastructure</Badge>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Facilities</h1>
          <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Venues, Fields & Courts</p>
        </div>
        {canManage && (
          <Button className="h-14 px-8 rounded-2xl font-black shadow-xl shadow-primary/20" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-5 w-5 mr-2" /> Add Facility
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary opacity-30" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {facilities?.map(facility => (
            <Card
              key={facility.id}
              className={cn("rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden bg-white cursor-pointer hover:ring-primary/20 transition-all", activeFacilityId === facility.id && "ring-primary/30 shadow-lg")}
              onClick={() => setActiveFacilityId(activeFacilityId === facility.id ? null : facility.id)}
            >
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="bg-primary/10 p-4 rounded-2xl">
                    <Building2 className="h-7 w-7 text-primary" />
                  </div>
                  {canManage && (
                    <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                      onClick={e => { e.stopPropagation(); handleDelete(facility.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">{facility.name}</h3>
                  {facility.address && (
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" /> {facility.address}
                    </p>
                  )}
                  {facility.notes && <p className="text-xs text-muted-foreground mt-2 italic">{facility.notes}</p>}
                </div>

                {activeFacilityId === facility.id && (
                  <div className="space-y-4 pt-4 border-t animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Fields / Courts</p>
                      {canManage && (
                        <Button size="sm" variant="outline" className="rounded-xl h-8 font-black uppercase text-[9px] px-4"
                          onClick={e => { e.stopPropagation(); setIsFieldOpen(true); }}>
                          <Plus className="h-3 w-3 mr-1" /> Add Field
                        </Button>
                      )}
                    </div>
                    <div className="space-y-2">
                      {fields?.map(field => (
                        <div key={field.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-2xl border">
                          <LayoutGrid className="h-4 w-4 text-primary" />
                          <span className="text-xs font-black uppercase">{field.name}</span>
                        </div>
                      ))}
                      {(!fields || fields.length === 0) && (
                        <div className="py-6 text-center border-2 border-dashed rounded-2xl opacity-40">
                          <p className="text-[10px] font-black uppercase">No fields added yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {(!facilities || facilities.length === 0) && (
            <div className="col-span-full py-24 text-center border-2 border-dashed rounded-[2.5rem] opacity-40 space-y-4">
              <Building2 className="h-12 w-12 mx-auto" />
              <p className="font-black uppercase text-sm">No facilities added yet</p>
            </div>
          )}
        </div>
      )}

      {/* Create Facility Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md">
          <div className="h-2 bg-primary w-full" />
          <div className="p-8 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase">New Facility</DialogTitle>
              <DialogDescription className="font-bold text-primary uppercase text-[10px] tracking-widest">Venue registration</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Facility Name *</Label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Central Sports Complex" className="h-12 rounded-xl border-2 font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Address</Label>
                <Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="123 Main St" className="h-12 rounded-xl border-2 font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Notes</Label>
                <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Parking, access codes, contact info..." className="rounded-xl border-2 font-medium" />
              </div>
            </div>
            <DialogFooter>
              <Button className="w-full h-14 rounded-2xl font-black shadow-xl" onClick={handleCreate} disabled={isSaving || !form.name.trim()}>
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Facility"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Field Dialog */}
      <Dialog open={isFieldOpen} onOpenChange={setIsFieldOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-sm">
          <DialogHeader className="p-8 pb-0">
            <DialogTitle className="text-2xl font-black uppercase">Add Field</DialogTitle>
          </DialogHeader>
          <div className="p-8 space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-widest">Field / Court Name</Label>
            <Input value={fieldName} onChange={e => setFieldName(e.target.value)} placeholder="e.g. Field A, Court 1" className="h-12 rounded-xl border-2 font-bold" />
            <Button className="w-full h-14 rounded-2xl font-black shadow-xl mt-4" onClick={handleAddField} disabled={isSaving || !fieldName.trim()}>
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Add Field"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </ProGate>
  );
}
