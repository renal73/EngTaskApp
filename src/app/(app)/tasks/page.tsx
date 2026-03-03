"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Search, LayoutGrid, List, Calendar, MapPin, ArrowRight, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AnimatedContent from "@/components/animations/animated-content";
import AnimatedList from "@/components/animations/animated-list";
import SplitText from "@/components/animations/split-text";
import { type Task, getUrgencyLevel, getUrgencyBg, getUrgencyColor, getCategoryLabel, getCategoryColor, getPriorityColor, getStatusLabel, getStatusColor, getDaysUntilDeadline, formatDate } from "@/lib/types";

export default function TaskListPage() {
    const { data: session } = useSession();
    const user = session?.user as any;
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    useEffect(() => {
        fetch("/api/tasks").then(r => r.json()).then(d => { setTasks(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

    const filtered = tasks.filter(t => {
        if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
        if (statusFilter !== "all" && t.status !== statusFilter) return false;
        if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
        return true;
    });

    const statusCounts: Record<string, number> = { all: tasks.length, pending: 0, in_progress: 0, completed: 0, overdue: 0 };
    tasks.forEach(t => { if (statusCounts[t.status] !== undefined) statusCounts[t.status]++; });

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <AnimatedContent>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold"><SplitText text="Daftar Tugas" splitBy="words" delay={0.1} /></h1>
                        <p className="text-sm text-muted-foreground mt-1">{filtered.length} tugas ditemukan</p>
                    </div>
                    {(user?.role === "supervisor" || user?.role === "admin") && (
                        <Link href="/tasks/create"><Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white gap-2">+ Tugas Baru</Button></Link>
                    )}
                </div>
            </AnimatedContent>

            <AnimatedContent delay={0.1}>
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex items-center gap-2 flex-1 bg-accent/30 rounded-lg px-3 border border-border/50">
                        <Search className="w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Cari tugas..." value={search} onChange={e => setSearch(e.target.value)} className="border-0 bg-transparent shadow-none focus-visible:ring-0" />
                    </div>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger className="w-full sm:w-[200px] bg-accent/30 border-border/50"><SlidersHorizontal className="w-4 h-4 mr-2" /><SelectValue placeholder="Kategori" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Kategori</SelectItem>
                            <SelectItem value="preventive">Preventive Maintenance</SelectItem>
                            <SelectItem value="corrective">Corrective Maintenance</SelectItem>
                            <SelectItem value="inspection">Inspection</SelectItem>
                            <SelectItem value="emergency">Emergency Repair</SelectItem>
                        </SelectContent>
                    </Select>
                    <div className="flex items-center gap-1 border border-border/50 rounded-lg p-1">
                        <Button variant={viewMode === "grid" ? "secondary" : "ghost"} size="icon" className="h-8 w-8" onClick={() => setViewMode("grid")}><LayoutGrid className="w-4 h-4" /></Button>
                        <Button variant={viewMode === "list" ? "secondary" : "ghost"} size="icon" className="h-8 w-8" onClick={() => setViewMode("list")}><List className="w-4 h-4" /></Button>
                    </div>
                </div>
            </AnimatedContent>

            <AnimatedContent delay={0.15}>
                <Tabs value={statusFilter} onValueChange={setStatusFilter}>
                    <TabsList className="w-full justify-start bg-accent/30 p-1 h-auto flex-wrap">
                        {([["all", "Semua"], ["pending", "Menunggu"], ["in_progress", "Dikerjakan"], ["completed", "Selesai"], ["overdue", "Overdue"]] as const).map(([key, label]) => (
                            <TabsTrigger key={key} value={key} className="text-xs data-[state=active]:bg-card gap-1.5">{label}<span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent">{statusCounts[key] ?? 0}</span></TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </AnimatedContent>

            <div className={viewMode === "grid" ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3"}>
                <AnimatedList delay={0.06}>
                    {filtered.map(task => {
                        const urgency = getUrgencyLevel(task.deadline);
                        const days = getDaysUntilDeadline(task.deadline);
                        if (viewMode === "list") {
                            return (
                                <Link key={task.id} href={`/tasks/${task.id}`}>
                                    <motion.div className={`flex items-center gap-4 p-4 rounded-xl border ${getUrgencyBg(urgency)} hover:shadow-md transition-all cursor-pointer group`} whileHover={{ x: 4 }}>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium truncate group-hover:text-blue-400 transition-colors">{task.title}</h3>
                                            <div className="flex items-center gap-2 flex-wrap mt-1">
                                                <Badge variant="outline" className={`text-[10px] ${getCategoryColor(task.category)}`}>{getCategoryLabel(task.category)}</Badge>
                                                <Badge variant="outline" className={`text-[10px] ${getStatusColor(task.status)}`}>{getStatusLabel(task.status)}</Badge>
                                                {task.deleteRequested && <Badge variant="outline" className="text-[10px] bg-red-500/10 text-red-400 border-red-500/30">Hapus Diminta</Badge>}
                                                <span className="text-xs text-muted-foreground">📍 {task.location}</span>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className={`text-sm font-bold ${getUrgencyColor(urgency)}`}>{days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? "Hari ini!" : `${days}d left`}</p>
                                            <p className="text-xs text-muted-foreground mt-1">{task.assignedTo?.name}</p>
                                        </div>
                                    </motion.div>
                                </Link>
                            );
                        }
                        return (
                            <Link key={task.id} href={`/tasks/${task.id}`}>
                                <motion.div className={`p-4 rounded-xl border ${getUrgencyBg(urgency)} hover:shadow-lg transition-all cursor-pointer group h-full`} whileHover={{ y: -4, scale: 1.01 }}>
                                    <div className="flex items-center justify-between mb-3">
                                        <Badge variant="outline" className={`text-[10px] ${getCategoryColor(task.category)}`}>{getCategoryLabel(task.category)}</Badge>
                                        <Badge variant="outline" className={`text-[10px] ${getStatusColor(task.status)}`}>{getStatusLabel(task.status)}</Badge>
                                    </div>
                                    <h3 className="font-semibold text-sm mb-2 group-hover:text-blue-400 transition-colors line-clamp-2">{task.title}</h3>
                                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /><span className="truncate">{task.location}</span></div>
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="w-3 h-3" /><span>{formatDate(task.deadline)}</span></div>
                                    </div>
                                    {task.deleteRequested && <Badge variant="outline" className="text-[10px] bg-red-500/10 text-red-400 border-red-500/30 mt-2">Hapus Diminta</Badge>}
                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                                        <Badge variant="outline" className={`text-[10px] ${getPriorityColor(task.priority)}`}>{task.priority.toUpperCase()}</Badge>
                                        <p className={`text-xs font-bold ${getUrgencyColor(urgency)}`}>{days < 0 ? `${Math.abs(days)} hari overdue` : days === 0 ? "Hari ini!" : `${days} hari lagi`}</p>
                                    </div>
                                </motion.div>
                            </Link>
                        );
                    })}
                </AnimatedList>
            </div>

            {filtered.length === 0 && <AnimatedContent><div className="text-center py-16"><p className="text-muted-foreground">Tidak ada tugas ditemukan</p></div></AnimatedContent>}
        </div>
    );
}
