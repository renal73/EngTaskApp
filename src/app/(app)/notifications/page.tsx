"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BellOff, CheckCheck, AlertTriangle, Clock, UserPlus, RefreshCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AnimatedContent from "@/components/animations/animated-content";
import AnimatedList from "@/components/animations/animated-list";
import SplitText from "@/components/animations/split-text";
import { type Notification } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

function getNotifIcon(type: string) {
    switch (type) {
        case "overdue": return <AlertTriangle className="w-4 h-4 text-red-400" />;
        case "deadline_warning": return <Clock className="w-4 h-4 text-amber-400" />;
        case "new_task": return <UserPlus className="w-4 h-4 text-blue-400" />;
        case "status_change": return <RefreshCcw className="w-4 h-4 text-emerald-400" />;
        case "delete_request": return <Trash2 className="w-4 h-4 text-orange-400" />;
        default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
}

function getNotifColor(type: string) {
    switch (type) {
        case "overdue": return "bg-red-500/10 border-red-500/30";
        case "deadline_warning": return "bg-amber-500/10 border-amber-500/30";
        case "new_task": return "bg-blue-500/10 border-blue-500/30";
        case "status_change": return "bg-emerald-500/10 border-emerald-500/30";
        case "delete_request": return "bg-orange-500/10 border-orange-500/30";
        default: return "bg-accent border-border/30";
    }
}

export default function NotificationsPage() {
    const [filter, setFilter] = useState("all");
    const [notifs, setNotifs] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/notifications").then(r => r.json()).then(d => { setNotifs(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const unreadCount = notifs.filter(n => !n.read).length;
    const filtered = filter === "all" ? notifs : filter === "unread" ? notifs.filter(n => !n.read) : notifs.filter(n => n.read);

    const markAllRead = async () => {
        await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markAllRead: true }) });
        setNotifs(notifs.map(n => ({ ...n, read: true })));
    };

    const toggleRead = async (nid: string, currentRead: boolean) => {
        await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notificationId: nid, currentRead }) });
        setNotifs(notifs.map(n => n.id === nid ? { ...n, read: !n.read } : n));
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <AnimatedContent>
                <div className="flex items-center justify-between">
                    <div><h1 className="text-2xl font-bold"><SplitText text="Notifikasi" splitBy="characters" delay={0.03} /></h1><p className="text-sm text-muted-foreground mt-1">{unreadCount} notifikasi belum dibaca</p></div>
                    <Button variant="outline" size="sm" className="gap-2" onClick={markAllRead} disabled={unreadCount === 0}><CheckCheck className="w-4 h-4" /> Tandai Semua Dibaca</Button>
                </div>
            </AnimatedContent>

            <AnimatedContent delay={0.1}>
                <Tabs value={filter} onValueChange={setFilter}>
                    <TabsList className="bg-accent/30 p-1">
                        <TabsTrigger value="all" className="data-[state=active]:bg-card gap-1.5">Semua <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent">{notifs.length}</span></TabsTrigger>
                        <TabsTrigger value="unread" className="data-[state=active]:bg-card gap-1.5">Belum Dibaca <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent">{unreadCount}</span></TabsTrigger>
                        <TabsTrigger value="read" className="data-[state=active]:bg-card">Sudah Dibaca</TabsTrigger>
                    </TabsList>
                </Tabs>
            </AnimatedContent>

            <AnimatedList className="space-y-2" delay={0.06}>
                {filtered.map(notif => (
                    <motion.div key={notif.id} className={`p-4 rounded-xl border transition-all cursor-pointer ${notif.read ? "bg-card/50 border-border/30 opacity-70" : getNotifColor(notif.type)}`} whileHover={{ x: 4, opacity: 1 }} whileTap={{ scale: 0.99 }} onClick={() => toggleRead(notif.id, notif.read)}>
                        <div className="flex items-start gap-3">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${notif.read ? "bg-accent" : getNotifColor(notif.type)}`}>{getNotifIcon(notif.type)}</div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2"><p className={`text-sm font-medium ${notif.read ? "text-muted-foreground" : ""}`}>{notif.title}</p>{!notif.read && <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0" />}</div>
                                <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>
                                <p className="text-[10px] text-muted-foreground mt-1.5">{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: id })}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatedList>

            {filtered.length === 0 && (
                <AnimatedContent><div className="text-center py-16"><BellOff className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" /><p className="text-muted-foreground">Tidak ada notifikasi</p></div></AnimatedContent>
            )}
        </div>
    );
}
