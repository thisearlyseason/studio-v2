"use client";

import React, { useState } from 'react';
import { useTeam } from '@/components/providers/team-provider';
import { ProGate } from '@/components/ProGate';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, addDoc, deleteDoc, doc, where, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { FolderOpen, Plus, Trash2, ExternalLink, FileText, ClipboardList, Users, Calendar, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const DOC_TYPES = [
  { value: 'waiver', label: 'Waiver', icon: ClipboardList },
  { value: 'registration', label: 'Registration Form', icon: FileText },
  { value: 'policy', label: 'Club Policy', icon: FileText },
  { value: 'tournament', label: 'Tournament Doc', icon: Calendar },
  { value: 'other', label: 'Other', icon: FileText },
];

const ASSIGN_TYPES = [
  { value: 'club', label: 'Entire Club' },
  { value: 'team', label: 'Specific Team' },
  { value: 'event', label: 'Specific Event' },
];

export default function DocumentsPage() {
  const { clubId, isClubManager, isStaff, teams } = useTeam();
  const db = useFirestore();

  const docsQuery = useMemoFirebase(() => {
    if (!db || !clubId) return null;
    return query(
      collection(db, 'documents'),
      where('clubId', '==', clubId),
      orderBy('createdAt', 'desc')
    );
  }, [db, clubId]);

  const { data: documents, isLoading } = useCollection<any>(docsQuery);

  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [form, setForm] = useState({
    title: '',
    fileUrl: '',
    docType: 'waiver',
    assignedToType: 'club',
    assignedToId: '',
  });
  const [isSaving, setIsSaving] = useState(false);

  const canManage = isClubManager || isStaff;

  const filteredDocs = filterType === 'all'
    ? documents
    : documents?.filter(d => d.docType === filterType);

  const handleCreate = async () => {
    if (!form.title.trim() || !form.fileUrl.trim() || !db || !clubId) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'documents'), {
        clubId,
        title: form.title,
        fileUrl: form.fileUrl,
        docType: form.docType,
        assignedToType: form.assignedToType,
        assignedToId: form.assignedToId || clubId,
        createdAt: new Date().toISOString(),
      });
      setForm({ title: '', fileUrl: '', docType: 'waiver', assignedToType: 'club', assignedToId: '' });
      setIsOpen(false);
      toast({ title: "Document Added" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    await deleteDoc(doc(db, 'documents', id));
    toast({ title: "Document Removed" });
  };

  const getDocIcon = (type: string) => DOC_TYPES.find(d => d.value === type)?.icon || FileText;

  return (
    <ProGate feature="club_documents">
    <div className="space-y-10 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <Badge className="bg-primary/10 text-primary border-none font-black uppercase tracking-widest text-[9px] h-6 px-3">File Hub</Badge>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Documents</h1>
          <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-[10px] ml-1">Waivers, Policies & Club Files</p>
        </div>
        <div className="flex gap-3">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-12 w-44 rounded-xl border-2 font-bold text-xs">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">All Documents</SelectItem>
              {DOC_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
          {canManage && (
            <Button className="h-12 px-8 rounded-2xl font-black shadow-xl shadow-primary/20" onClick={() => setIsOpen(true)}>
              <Plus className="h-5 w-5 mr-2" /> Upload
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary opacity-30" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocs?.map(doc => {
            const DocIcon = getDocIcon(doc.docType);
            return (
              <Card key={doc.id} className="rounded-[2.5rem] border-none shadow-md ring-1 ring-black/5 overflow-hidden bg-white group hover:ring-primary/20 transition-all">
                <CardContent className="p-8 space-y-5">
                  <div className="flex items-start justify-between">
                    <div className="bg-primary/10 p-4 rounded-2xl">
                      <DocIcon className="h-7 w-7 text-primary" />
                    </div>
                    <div className="flex gap-2">
                      <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/5">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                      {canManage && (
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-50"
                          onClick={() => handleDelete(doc.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-black text-lg uppercase tracking-tight leading-tight">{doc.title}</h3>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">{doc.docType}</Badge>
                      <Badge variant="outline" className="text-[8px] font-black uppercase">{doc.assignedToType}</Badge>
                    </div>
                  </div>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Added {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                  </p>
                </CardContent>
              </Card>
            );
          })}
          {(!filteredDocs || filteredDocs.length === 0) && (
            <div className="col-span-full py-24 text-center border-2 border-dashed rounded-[2.5rem] opacity-40 space-y-4">
              <FolderOpen className="h-12 w-12 mx-auto" />
              <p className="font-black uppercase text-sm">No documents yet</p>
            </div>
          )}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl sm:max-w-md">
          <div className="h-2 bg-primary w-full" />
          <div className="p-8 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase">Add Document</DialogTitle>
              <DialogDescription className="font-bold text-primary uppercase text-[10px] tracking-widest">Club File Registration</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">Document Title *</Label>
                <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. 2025 Season Waiver" className="h-12 rounded-xl border-2 font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest">File URL *</Label>
                <Input value={form.fileUrl} onChange={e => setForm({ ...form, fileUrl: e.target.value })} placeholder="https://drive.google.com/..." className="h-12 rounded-xl border-2 font-bold" />
                <p className="text-[9px] text-muted-foreground italic">Paste a Google Drive, Dropbox, or any public link</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Type</Label>
                  <Select value={form.docType} onValueChange={v => setForm({ ...form, docType: v })}>
                    <SelectTrigger className="h-12 rounded-xl border-2 font-bold text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {DOC_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Assign To</Label>
                  <Select value={form.assignedToType} onValueChange={v => setForm({ ...form, assignedToType: v, assignedToId: '' })}>
                    <SelectTrigger className="h-12 rounded-xl border-2 font-bold text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {ASSIGN_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {form.assignedToType === 'team' && (
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Select Team</Label>
                  <Select value={form.assignedToId} onValueChange={v => setForm({ ...form, assignedToId: v })}>
                    <SelectTrigger className="h-12 rounded-xl border-2 font-bold text-xs"><SelectValue placeholder="Choose team..." /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button className="w-full h-14 rounded-2xl font-black shadow-xl" onClick={handleCreate} disabled={isSaving || !form.title.trim() || !form.fileUrl.trim()}>
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Add Document"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  </ProGate>
  );
}