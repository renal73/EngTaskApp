"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { ClipboardCheck, Clock, AlertTriangle, TrendingUp, Plus, ArrowRight, Zap, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import SpotlightCard from "@/components/animations/spotlight-card";
import AnimatedContent from "@/components/animations/animated-content";
import CountUp from "@/components/animations/count-up";
import SplitText from "@/components/animations/split-text";
import GradientText from "@/components/animations/gradient-text";
import AnimatedList from "@/components/animations/animated-list";
import { type Task, type Stats, type Notification as TNotif, getUrgencyLevel, getUrgencyBg, getUrgencyColor, getCategoryLabel, getCategoryColor, getPriorityColor, getDaysUntilDeadline, formatDate } from "@/lib/types";

export default function DashboardPage() {
    const { data: session } = useSession();
    const user = session?.user as any;
    const [stats, setStats] = useState<Stats | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [notifs, setNotifs] = useState<TNotif[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch("/api/stats").then(r => r.json()),
            fetch("/api/tasks").then(r => r.json()),
            fetch("/api/notifications").then(r => r.json()),
        ]).then(([s, t, n]) => {
            setStats(s);
            setTasks(Array.isArray(t) ? t : []);
            setNotifs(Array.isArray(n) ? n : []);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    if (loading) {
        return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;
    }

    const activeTasks = tasks.filter(t => t.status !== "completed" && t.status !== "cancelled");
    const focusTasks = [...activeTasks].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()).slice(0, 3);
    const unreadNotifs = notifs.filter(n => !n.read);
    const firstName = user?.name?.split(" ")[0] || "User";

    const statCards = [
        { label: "Tugas Aktif", value: stats?.active || 0, icon: ClipboardCheck, color: "from-blue-500 to-blue-600", sc: "rgba(59,130,246,0.15)" },
        { label: "Deadline Mendekat", value: stats?.warning || 0, icon: Clock, color: "from-amber-500 to-orange-500", sc: "rgba(245,158,11,0.15)" },
        { label: "Overdue", value: stats?.overdue || 0, icon: AlertTriangle, color: "from-red-500 to-rose-500", sc: "rgba(239,68,68,0.15)" },
        { label: "Completion Rate", value: stats?.completionRate || 0, icon: TrendingUp, color: "from-emerald-500 to-green-500", sc: "rgba(16,185,129,0.15)", suffix: "%" },
    ];

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold">
                        <SplitText text={`Halo, `} splitBy="characters" delay={0.02} />
                        <GradientText text={`${firstName}! 👋`} className="text-2xl lg:text-3xl font-bold" />
                    </h1>
                    <p className="text-muted-foreground mt-1">Berikut ringkasan tugas Anda hari ini</p>
                </div>
                {(user?.role === "supervisor" || user?.role === "admin") && (
                    <Link href="/tasks/create">
                        <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg shadow-blue-500/25 gap-2">
                            <Plus className="w-4 h-4" /><span className="hidden sm:inline">Tugas Baru</span>
                        </Button>
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((s, i) => (
                    <AnimatedContent key={s.label} delay={i * 0.1}>
                        <SpotlightCard className="p-4 lg:p-5" spotlightColor={s.sc}>
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}>
                                <s.icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="mt-3">
                                <p className="text-2xl lg:text-3xl font-bold"><CountUp target={s.value} duration={1.5} suffix={s.suffix} /></p>
                                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                            </div>
                        </SpotlightCard>
                    </AnimatedContent>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                    <AnimatedContent delay={0.2}>
                        <div className="flex items-center gap-2 mb-1">
                            <Zap className="w-5 h-5 text-amber-400" />
                            <h2 className="text-lg font-semibold">Daily Focus Mode</h2>
                            <Badge variant="outline" className="text-amber-400 border-amber-400/30 text-xs">Top 3 Urgent</Badge>
                        </div>
                    </AnimatedContent>

                    {focusTasks.length === 0 ? (
                        <AnimatedContent delay={0.3}><div className="text-center py-8 text-muted-foreground">Belum ada tugas aktif</div></AnimatedContent>
                    ) : (
                        <AnimatedList className="space-y-3">
                            {focusTasks.map((task, i) => {
                                const urgency = getUrgencyLevel(task.deadline);
                                const days = getDaysUntilDeadline(task.deadline);
                                return (
                                    <Link key={task.id} href={`/tasks/${task.id}`}>
                                        <motion.div className={`relative p-4 rounded-xl border ${getUrgencyBg(urgency)} hover:shadow-lg transition-all duration-300 cursor-pointer group`} whileHover={{ scale: 1.01, x: 4 }} whileTap={{ scale: 0.99 }}>
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-lg font-bold text-muted-foreground/50">#{i + 1}</span>
                                                        <h3 className="font-semibold truncate group-hover:text-blue-400 transition-colors">{task.title}</h3>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                                                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                                                        <Badge variant="outline" className={`text-xs ${getCategoryColor(task.category)}`}>{getCategoryLabel(task.category)}</Badge>
                                                        <Badge variant="outline" className={`text-xs ${getPriorityColor(task.priority)}`}>{task.priority.toUpperCase()}</Badge>
                                                        <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(task.deadline)}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <p className={`text-sm font-bold ${getUrgencyColor(urgency)}`}>{days < 0 ? `${Math.abs(days)} hari overdue` : days === 0 ? "Hari ini!" : `${days} hari lagi`}</p>
                                                    <ArrowRight className="w-4 h-4 text-muted-foreground mt-2 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                            </div>
                                        </motion.div>
                                    </Link>
                                );
                            })}
                        </AnimatedList>
                    )}

                    <AnimatedContent delay={0.4}>
                        <Link href="/tasks"><Button variant="outline" className="w-full gap-2">Lihat Semua Tugas<ArrowRight className="w-4 h-4" /></Button></Link>
                    </AnimatedContent>
                </div>

                <div className="space-y-4">
                    <AnimatedContent delay={0.3}>
                        <SpotlightCard className="p-5" spotlightColor="rgba(16,185,129,0.12)">
                            <h3 className="font-semibold mb-3">Progress</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Penyelesaian</span><span className="font-medium">{stats?.completed || 0}/{stats?.total || 0}</span></div>
                                <Progress value={stats?.completionRate || 0} className="h-2" />
                                <p className="text-xs text-muted-foreground">{stats?.completionRate || 0}% tugas diselesaikan</p>
                            </div>
                        </SpotlightCard>
                    </AnimatedContent>

                    <AnimatedContent delay={0.4}>
                        <SpotlightCard className="p-5" spotlightColor="rgba(139,92,246,0.12)">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold">Notifikasi Terbaru</h3>
                                <Link href="/notifications"><Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">{unreadNotifs.length} baru</Badge></Link>
                            </div>
                            <div className="space-y-3">
                                {unreadNotifs.length === 0 ? <p className="text-xs text-muted-foreground">Tidak ada notifikasi baru</p> : unreadNotifs.slice(0, 3).map(notif => (
                                    <motion.div key={notif.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer" whileHover={{ x: 2 }}>
                                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${notif.type === "overdue" ? "bg-red-500" : notif.type === "deadline_warning" ? "bg-amber-500" : "bg-blue-500"}`} />
                                        <div className="min-w-0"><p className="text-sm font-medium truncate">{notif.title}</p><p className="text-xs text-muted-foreground line-clamp-1">{notif.message}</p></div>
                                    </motion.div>
                                ))}
                            </div>
                        </SpotlightCard>
                    </AnimatedContent>
                </div>
            </div>
        </div>
    );
}
