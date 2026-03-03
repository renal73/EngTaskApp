"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import AnimatedContent from "@/components/animations/animated-content";
import SplitText from "@/components/animations/split-text";
import SpotlightCard from "@/components/animations/spotlight-card";
import { type User } from "@/lib/types";

export default function CreateTaskPage() {
    const { data: session } = useSession();
    const user = session?.user as any;
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [checklists, setChecklists] = useState<string[]>([""]);
    const [formData, setFormData] = useState({ title: "", description: "", location: "", category: "", priority: "medium", assignedToId: "", startDate: "", deadline: "", recurring: "" });

    useEffect(() => {
        if (user?.role !== "supervisor" && user?.role !== "admin") { router.push("/dashboard"); return; }
        fetch("/api/users").then(r => r.json()).then(d => setUsers(Array.isArray(d) ? d.filter((u: User) => u.role === "technician") : [])).catch(() => { });
    }, [user, router]);

    const update = (key: string, val: string) => setFormData(p => ({ ...p, [key]: val }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const validChecklists = checklists.filter(c => c.trim()).map(c => ({ label: c.trim() }));
        const res = await fetch("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...formData, checklists: validChecklists }),
        });
        if (res.ok) { router.push("/tasks"); } else { setLoading(false); alert("Gagal membuat tugas"); }
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <AnimatedContent><Link href="/tasks"><Button variant="ghost" className="gap-2 -ml-2"><ArrowLeft className="w-4 h-4" />Kembali</Button></Link></AnimatedContent>

            <AnimatedContent delay={0.1}>
                <h1 className="text-2xl font-bold"><SplitText text="Buat Tugas Baru" splitBy="words" delay={0.1} /></h1>
                <p className="text-muted-foreground mt-1">Isi form berikut untuk membuat tugas baru</p>
            </AnimatedContent>

            <form onSubmit={handleSubmit} className="space-y-6">
                <AnimatedContent delay={0.2}>
                    <SpotlightCard className="p-5">
                        <h3 className="font-semibold mb-4">Informasi Dasar</h3>
                        <div className="space-y-4">
                            <div><Label htmlFor="title">Judul Tugas *</Label><Input id="title" placeholder="Contoh: Inspeksi Trafo Unit 3" value={formData.title} onChange={e => update("title", e.target.value)} className="bg-accent/30 border-border/50" required /></div>
                            <div><Label htmlFor="description">Deskripsi</Label><Textarea id="description" placeholder="Detail pekerjaan..." value={formData.description} onChange={e => update("description", e.target.value)} className="bg-accent/30 border-border/50 min-h-[80px]" /></div>
                            <div><Label htmlFor="location">Lokasi *</Label><Input id="location" placeholder="Contoh: Gedung Utama - Lantai 2" value={formData.location} onChange={e => update("location", e.target.value)} className="bg-accent/30 border-border/50" required /></div>
                        </div>
                    </SpotlightCard>
                </AnimatedContent>

                <AnimatedContent delay={0.3}>
                    <SpotlightCard className="p-5">
                        <h3 className="font-semibold mb-4">Klasifikasi</h3>
                        <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                                <Label>Kategori *</Label>
                                <Select value={formData.category} onValueChange={v => update("category", v)} required>
                                    <SelectTrigger className="bg-accent/30 border-border/50"><SelectValue placeholder="Pilih" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="preventive">Preventive Maintenance</SelectItem>
                                        <SelectItem value="corrective">Corrective Maintenance</SelectItem>
                                        <SelectItem value="inspection">Inspection</SelectItem>
                                        <SelectItem value="emergency">Emergency Repair</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Prioritas</Label>
                                <Select value={formData.priority} onValueChange={v => update("priority", v)}>
                                    <SelectTrigger className="bg-accent/30 border-border/50"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="critical">Critical</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Teknisi *</Label>
                                <Select value={formData.assignedToId} onValueChange={v => update("assignedToId", v)} required>
                                    <SelectTrigger className="bg-accent/30 border-border/50"><SelectValue placeholder="Pilih" /></SelectTrigger>
                                    <SelectContent>
                                        {users.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                                        {users.length === 0 && <SelectItem value="none" disabled>Belum ada teknisi</SelectItem>}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </SpotlightCard>
                </AnimatedContent>

                <AnimatedContent delay={0.4}>
                    <SpotlightCard className="p-5">
                        <h3 className="font-semibold mb-4">Jadwal</h3>
                        <div className="grid sm:grid-cols-3 gap-4">
                            <div><Label>Tanggal Mulai *</Label><Input type="date" value={formData.startDate} onChange={e => update("startDate", e.target.value)} className="bg-accent/30 border-border/50" required /></div>
                            <div><Label>Deadline *</Label><Input type="date" value={formData.deadline} onChange={e => update("deadline", e.target.value)} className="bg-accent/30 border-border/50" required /></div>
                            <div>
                                <Label>Recurring</Label>
                                <Select value={formData.recurring} onValueChange={v => update("recurring", v)}>
                                    <SelectTrigger className="bg-accent/30 border-border/50"><SelectValue placeholder="Tidak" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Tidak</SelectItem>
                                        <SelectItem value="weekly">Mingguan</SelectItem>
                                        <SelectItem value="monthly">Bulanan</SelectItem>
                                        <SelectItem value="yearly">Tahunan</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </SpotlightCard>
                </AnimatedContent>

                <AnimatedContent delay={0.45}>
                    <SpotlightCard className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold">Checklist Pekerjaan</h3>
                            <Button type="button" variant="outline" size="sm" className="gap-1" onClick={() => setChecklists([...checklists, ""])}><Plus className="w-3 h-3" />Tambah</Button>
                        </div>
                        <div className="space-y-2">
                            {checklists.map((c, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <Input placeholder={`Item ${i + 1}`} value={c} onChange={e => { const n = [...checklists]; n[i] = e.target.value; setChecklists(n); }} className="bg-accent/30 border-border/50" />
                                    {checklists.length > 1 && <Button type="button" variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0 text-red-400" onClick={() => setChecklists(checklists.filter((_, j) => j !== i))}><X className="w-3 h-3" /></Button>}
                                </div>
                            ))}
                        </div>
                    </SpotlightCard>
                </AnimatedContent>

                <AnimatedContent delay={0.5}>
                    <div className="flex gap-3">
                        <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg shadow-blue-500/25 gap-2" size="lg" disabled={loading}>
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}{loading ? "Membuat..." : "Buat Tugas"}
                        </Button>
                        <Link href="/tasks"><Button type="button" variant="outline" size="lg">Batal</Button></Link>
                    </div>
                </AnimatedContent>
            </form>
        </div>
    );
}
