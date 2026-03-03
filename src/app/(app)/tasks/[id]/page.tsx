"use client";

import { use, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, User, Clock, CheckCircle2, AlertTriangle, Camera, FileText, Trash2, RefreshCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import AnimatedContent from "@/components/animations/animated-content";
import SplitText from "@/components/animations/split-text";
import SpotlightCard from "@/components/animations/spotlight-card";
import { type Task, getUrgencyLevel, getUrgencyColor, getUrgencyBg, getCategoryLabel, getCategoryColor, getPriorityColor, getStatusLabel, getStatusColor, getDaysUntilDeadline, formatDate } from "@/lib/types";

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { data: session } = useSession();
    const user = session?.user as any;
    const router = useRouter();
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState("");
    const [note, setNote] = useState("");

    useEffect(() => {
        fetch(`/api/tasks/${id}`).then(r => r.json()).then(d => { setTask(d); setLoading(false); }).catch(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;
    if (!task) return <div className="text-center py-16 text-muted-foreground">Tugas tidak ditemukan</div>;

    const urgency = getUrgencyLevel(task.deadline);
    const days = getDaysUntilDeadline(task.deadline);
    const isSupervisor = user?.role === "supervisor" || user?.role === "admin";

    const handleComplete = async () => {
        setActionLoading("complete");
        await fetch(`/api/tasks/${id}/complete`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ note }) });
        const updated = await fetch(`/api/tasks/${id}`).then(r => r.json());
        setTask(updated);
        setActionLoading("");
    };

    const handleStatusChange = async (status: string) => {
        setActionLoading("status");
        await fetch(`/api/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
        const updated = await fetch(`/api/tasks/${id}`).then(r => r.json());
        setTask(updated);
        setActionLoading("");
    };

    const handleDelete = async () => {
        if (!confirm(isSupervisor ? "Hapus tugas ini?" : "Ajukan permintaan hapus tugas ini?")) return;
        setActionLoading("delete");
        await fetch(`/api/tasks/${id}`, { method: "DELETE" });
        if (isSupervisor) { router.push("/tasks"); return; }
        const updated = await fetch(`/api/tasks/${id}`).then(r => r.json());
        setTask(updated);
        setActionLoading("");
    };

    const handleApproveDelete = async () => {
        if (!confirm("Setujui penghapusan tugas ini?")) return;
        setActionLoading("approve");
        await fetch(`/api/tasks/${id}/approve-delete`, { method: "POST" });
        router.push("/tasks");
    };

    const handleChecklistToggle = async (checklistId: string, checked: boolean) => {
        await fetch(`/api/tasks/${id}/checklist`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ checklistId, checked: !checked }) });
        const updated = await fetch(`/api/tasks/${id}`).then(r => r.json());
        setTask(updated);
    };

    const timeline = [
        { label: "Dibuat", date: task.createdAt, done: true, icon: FileText },
        { label: "Dikerjakan", date: task.startDate, done: task.status === "in_progress" || task.status === "completed", icon: Clock },
        { label: "Selesai", date: task.completedAt || task.deadline, done: task.status === "completed", icon: CheckCircle2 },
    ];

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <AnimatedContent><Link href="/tasks"><Button variant="ghost" className="gap-2 -ml-2"><ArrowLeft className="w-4 h-4" />Kembali</Button></Link></AnimatedContent>

            <AnimatedContent delay={0.1}>
                <div className={`p-6 rounded-2xl border ${getUrgencyBg(urgency)}`}>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <Badge variant="outline" className={getCategoryColor(task.category)}>{getCategoryLabel(task.category)}</Badge>
                                <Badge variant="outline" className={getPriorityColor(task.priority)}>{task.priority.toUpperCase()}</Badge>
                                <Badge variant="outline" className={getStatusColor(task.status)}>{getStatusLabel(task.status)}</Badge>
                                {task.recurring && <Badge variant="outline" className="text-cyan-400 border-cyan-400/30 gap-1"><RefreshCcw className="w-3 h-3" />{task.recurring}</Badge>}
                                {task.deleteRequested && <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30">Hapus Diminta</Badge>}
                            </div>
                            <h1 className="text-xl lg:text-2xl font-bold"><SplitText text={task.title} splitBy="words" delay={0.05} /></h1>
                            <p className="text-muted-foreground mt-2">{task.description}</p>
                        </div>
                        <div className="text-right">
                            <p className={`text-lg font-bold ${getUrgencyColor(urgency)}`}>{days < 0 ? `${Math.abs(days)} hari overdue` : days === 0 ? "Deadline hari ini!" : `${days} hari lagi`}</p>
                            {urgency === "overdue" && <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}><AlertTriangle className="w-6 h-6 text-red-500 ml-auto mt-1" /></motion.div>}
                        </div>
                    </div>
                </div>
            </AnimatedContent>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <AnimatedContent delay={0.2}>
                        <SpotlightCard className="p-5">
                            <h3 className="font-semibold mb-4">Informasi Tugas</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center"><MapPin className="w-4 h-4 text-blue-400" /></div><div><p className="text-xs text-muted-foreground">Lokasi</p><p className="text-sm font-medium">{task.location}</p></div></div>
                                <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center"><User className="w-4 h-4 text-purple-400" /></div><div><p className="text-xs text-muted-foreground">Teknisi</p><p className="text-sm font-medium">{task.assignedTo?.name}</p></div></div>
                                <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-lg bg-green-500/10 flex items-center justify-center"><Calendar className="w-4 h-4 text-green-400" /></div><div><p className="text-xs text-muted-foreground">Mulai</p><p className="text-sm font-medium">{formatDate(task.startDate)}</p></div></div>
                                <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center"><Clock className="w-4 h-4 text-red-400" /></div><div><p className="text-xs text-muted-foreground">Deadline</p><p className="text-sm font-medium">{formatDate(task.deadline)}</p></div></div>
                            </div>
                        </SpotlightCard>
                    </AnimatedContent>

                    <AnimatedContent delay={0.3}>
                        <SpotlightCard className="p-5">
                            <h3 className="font-semibold mb-4">Timeline Status</h3>
                            <div className="flex items-center justify-between relative">
                                <div className="absolute top-5 left-5 right-5 h-0.5 bg-border" />
                                {timeline.map((step, i) => (
                                    <motion.div key={step.label} className="relative flex flex-col items-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.15 }}>
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${step.done ? "bg-emerald-500 text-white" : "bg-accent text-muted-foreground"}`}><step.icon className="w-4 h-4" /></div>
                                        <p className="text-xs font-medium mt-2">{step.label}</p>
                                        <p className="text-[10px] text-muted-foreground">{formatDate(step.date)}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </SpotlightCard>
                    </AnimatedContent>

                    {task.checklists && task.checklists.length > 0 && (
                        <AnimatedContent delay={0.35}>
                            <SpotlightCard className="p-5">
                                <h3 className="font-semibold mb-4">Checklist Pekerjaan</h3>
                                <div className="space-y-3">
                                    {task.checklists.map(item => (
                                        <motion.div key={item.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors" whileHover={{ x: 4 }}>
                                            <Checkbox checked={item.checked} onCheckedChange={() => handleChecklistToggle(item.id, item.checked)} />
                                            <span className={`text-sm ${item.checked ? "line-through text-muted-foreground" : ""}`}>{item.label}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </SpotlightCard>
                        </AnimatedContent>
                    )}

                    {task.status !== "completed" && (
                        <AnimatedContent delay={0.4}>
                            <SpotlightCard className="p-5">
                                <h3 className="font-semibold mb-4">Catatan Penyelesaian</h3>
                                <Textarea placeholder="Tulis catatan teknis..." className="bg-accent/30 border-border/50 min-h-[80px]" value={note} onChange={e => setNote(e.target.value)} />
                            </SpotlightCard>
                        </AnimatedContent>
                    )}
                </div>

                <div className="space-y-4">
                    <AnimatedContent delay={0.25} direction="left">
                        <SpotlightCard className="p-5">
                            <h3 className="font-semibold mb-3">Aksi</h3>
                            <div className="space-y-2">
                                {task.status !== "completed" && (
                                    <>
                                        <Button className="w-full bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white gap-2" onClick={handleComplete} disabled={!!actionLoading}>
                                            {actionLoading === "complete" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Tandai Selesai
                                        </Button>
                                        {task.status === "pending" && (
                                            <Button variant="outline" className="w-full gap-2" onClick={() => handleStatusChange("in_progress")} disabled={!!actionLoading}>
                                                <Clock className="w-4 h-4" /> Mulai Kerjakan
                                            </Button>
                                        )}
                                    </>
                                )}
                                {task.deleteRequested && isSupervisor && (
                                    <Button className="w-full bg-gradient-to-r from-red-500 to-rose-500 text-white gap-2" onClick={handleApproveDelete} disabled={!!actionLoading}>
                                        {actionLoading === "approve" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Setujui Hapus
                                    </Button>
                                )}
                                {!task.deleteRequested && (
                                    <Button variant="outline" className="w-full gap-2 text-red-400 hover:text-red-400 hover:bg-red-500/10" onClick={handleDelete} disabled={!!actionLoading}>
                                        {actionLoading === "delete" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                        {isSupervisor ? "Hapus Tugas" : "Ajukan Hapus"}
                                    </Button>
                                )}
                            </div>
                        </SpotlightCard>
                    </AnimatedContent>

                    <AnimatedContent delay={0.35} direction="left">
                        <SpotlightCard className="p-5">
                            <h3 className="font-semibold mb-3">Dibuat Oleh</h3>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">{task.createdBy?.name?.charAt(0) || "?"}</div>
                                <div><p className="text-sm font-medium">{task.createdBy?.name}</p><p className="text-xs text-muted-foreground capitalize">{task.createdBy?.role}</p></div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-3">Dibuat pada {formatDate(task.createdAt)}</p>
                        </SpotlightCard>
                    </AnimatedContent>
                </div>
            </div>
        </div>
    );
}
