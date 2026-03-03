"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Users, Plus, CheckCircle2, Clock, AlertTriangle, ArrowRight, Loader2, UserPlus, Eye, EyeOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import AnimatedContent from "@/components/animations/animated-content";
import AnimatedList from "@/components/animations/animated-list";
import SplitText from "@/components/animations/split-text";
import SpotlightCard from "@/components/animations/spotlight-card";
import CountUp from "@/components/animations/count-up";
import { type Task, type User, type Stats, getStatusLabel, getStatusColor, getCategoryLabel, getCategoryColor, getPriorityColor, formatDate, getDaysUntilDeadline, getUrgencyLevel, getUrgencyColor } from "@/lib/types";

export default function SupervisorPage() {
    const { data: session } = useSession();
    const user = session?.user as any;
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [showCreateUser, setShowCreateUser] = useState(false);
    const [userForm, setUserForm] = useState({ name: "", email: "", password: "", userRole: "technician", phone: "" });
    const [creating, setCreating] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [createError, setCreateError] = useState("");

    useEffect(() => {
        if (user?.role !== "supervisor" && user?.role !== "admin") { router.push("/dashboard"); return; }
        Promise.all([
            fetch("/api/tasks").then(r => r.json()),
            fetch("/api/users").then(r => r.json()),
            fetch("/api/stats").then(r => r.json()),
        ]).then(([t, u, s]) => { setTasks(Array.isArray(t) ? t : []); setUsers(Array.isArray(u) ? u : []); setStats(s); setLoading(false); }).catch(() => setLoading(false));
    }, [user, router]);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setCreateError("");
        const res = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(userForm) });
        if (res.ok) {
            const newUser = await res.json();
            setUsers([newUser, ...users]);
            setShowCreateUser(false);
            setUserForm({ name: "", email: "", password: "", userRole: "technician", phone: "" });
        } else {
            const err = await res.json();
            setCreateError(err.error || "Gagal membuat user");
        }
        setCreating(false);
    };

    const handleApproveDelete = async (taskId: string) => {
        if (!confirm("Setujui penghapusan tugas ini?")) return;
        await fetch(`/api/tasks/${taskId}/approve-delete`, { method: "POST" });
        setTasks(tasks.filter(t => t.id !== taskId));
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

    const technicians = users.filter(u => u.role === "technician");
    const deleteRequests = tasks.filter(t => t.deleteRequested && !t.deleteApproved);

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <AnimatedContent>
                <div className="flex items-center justify-between">
                    <div><h1 className="text-2xl font-bold"><SplitText text="Panel Supervisor" splitBy="words" delay={0.1} /></h1><p className="text-sm text-muted-foreground mt-1">Kelola tim, tugas, dan persetujuan</p></div>
                    <div className="flex gap-2">
                        <Dialog open={showCreateUser} onOpenChange={setShowCreateUser}>
                            <DialogTrigger asChild><Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white gap-2"><UserPlus className="w-4 h-4" /><span className="hidden sm:inline">Tambah User</span></Button></DialogTrigger>
                            <DialogContent>
                                <DialogHeader><DialogTitle>Tambah User Baru</DialogTitle></DialogHeader>
                                <form onSubmit={handleCreateUser} className="space-y-4 mt-2">
                                    {createError && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-400">{createError}</div>}
                                    <div><Label>Nama *</Label><Input placeholder="Nama lengkap" value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} required /></div>
                                    <div><Label>Email *</Label><Input type="email" placeholder="email@example.com" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} required /></div>
                                    <div>
                                        <Label>Password *</Label>
                                        <div className="relative">
                                            <Input type={showPassword ? "text" : "password"} placeholder="Minimal 6 karakter" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} required />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                                        </div>
                                    </div>
                                    <div>
                                        <Label>Role *</Label>
                                        <Select value={userForm.userRole} onValueChange={v => setUserForm({ ...userForm, userRole: v })}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="technician">Teknisi</SelectItem>
                                                <SelectItem value="supervisor">Supervisor</SelectItem>
                                                {user?.role === "admin" && <SelectItem value="admin">Administrator</SelectItem>}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div><Label>Telepon</Label><Input placeholder="08xxxxxxxx" value={userForm.phone} onChange={e => setUserForm({ ...userForm, phone: e.target.value })} /></div>
                                    <Button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white gap-2" disabled={creating}>{creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}{creating ? "Membuat..." : "Buat User"}</Button>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <Link href="/tasks/create"><Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white gap-2"><Plus className="w-4 h-4" /><span className="hidden sm:inline">Tugas Baru</span></Button></Link>
                    </div>
                </div>
            </AnimatedContent>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Total Tugas", value: stats?.total || 0, icon: Users, color: "from-blue-500 to-blue-600", sc: "rgba(59,130,246,0.15)" },
                    { label: "Selesai", value: stats?.completed || 0, icon: CheckCircle2, color: "from-emerald-500 to-green-500", sc: "rgba(16,185,129,0.15)" },
                    { label: "Overdue", value: stats?.overdue || 0, icon: AlertTriangle, color: "from-red-500 to-rose-500", sc: "rgba(239,68,68,0.15)" },
                    { label: "Minta Hapus", value: deleteRequests.length, icon: Trash2, color: "from-orange-500 to-amber-500", sc: "rgba(245,158,11,0.15)" },
                ].map((s, i) => (
                    <AnimatedContent key={s.label} delay={i * 0.1}>
                        <SpotlightCard className="p-4" spotlightColor={s.sc}>
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}><s.icon className="w-5 h-5 text-white" /></div>
                            <div className="mt-3"><p className="text-2xl font-bold"><CountUp target={s.value} duration={1.5} /></p><p className="text-xs text-muted-foreground mt-1">{s.label}</p></div>
                        </SpotlightCard>
                    </AnimatedContent>
                ))}
            </div>

            {deleteRequests.length > 0 && (
                <AnimatedContent delay={0.3}>
                    <SpotlightCard className="p-5" spotlightColor="rgba(239,68,68,0.12)">
                        <h3 className="font-semibold mb-4 text-red-400">⚠️ Permintaan Hapus Tugas ({deleteRequests.length})</h3>
                        <div className="space-y-3">
                            {deleteRequests.map(task => (
                                <motion.div key={task.id} className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/20" whileHover={{ x: 4 }}>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm truncate">{task.title}</p>
                                        <p className="text-xs text-muted-foreground">{task.assignedTo?.name} • {formatDate(task.deadline)}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link href={`/tasks/${task.id}`}><Button variant="outline" size="sm" className="text-xs">Detail</Button></Link>
                                        <Button size="sm" variant="destructive" className="text-xs" onClick={() => handleApproveDelete(task.id)}>Hapus</Button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </SpotlightCard>
                </AnimatedContent>
            )}

            <AnimatedContent delay={0.35}>
                <SpotlightCard className="p-5" spotlightColor="rgba(139,92,246,0.12)">
                    <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Semua Tugas</h3><Badge variant="outline" className="text-xs">{tasks.length} tugas</Badge></div>
                    {tasks.length === 0 ? <p className="text-sm text-muted-foreground text-center py-8">Belum ada tugas</p> : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr className="border-b border-border/50">
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Judul</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">Teknisi</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden sm:table-cell">Deadline</th>
                                    <th className="py-3 px-2"></th>
                                </tr></thead>
                                <tbody>
                                    {tasks.slice(0, 15).map(task => (
                                        <motion.tr key={task.id} className="border-b border-border/30 hover:bg-accent/30 transition-colors" whileHover={{ x: 2 }}>
                                            <td className="py-3 px-2"><div className="flex flex-col"><span className="font-medium truncate max-w-[200px]">{task.title}</span><Badge variant="outline" className={`text-[10px] w-fit mt-1 ${getCategoryColor(task.category)}`}>{getCategoryLabel(task.category)}</Badge></div></td>
                                            <td className="py-3 px-2 hidden md:table-cell text-muted-foreground">{task.assignedTo?.name}</td>
                                            <td className="py-3 px-2"><Badge variant="outline" className={`text-[10px] ${getStatusColor(task.status)}`}>{getStatusLabel(task.status)}</Badge></td>
                                            <td className="py-3 px-2 hidden sm:table-cell"><span className={`text-xs font-medium ${getUrgencyColor(getUrgencyLevel(task.deadline))}`}>{formatDate(task.deadline)}</span></td>
                                            <td className="py-3 px-2"><Link href={`/tasks/${task.id}`}><ArrowRight className="w-4 h-4 text-muted-foreground hover:text-foreground" /></Link></td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SpotlightCard>
            </AnimatedContent>

            <AnimatedContent delay={0.4}>
                <SpotlightCard className="p-5" spotlightColor="rgba(6,182,212,0.12)">
                    <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Tim Teknisi</h3><Badge variant="outline" className="text-xs">{technicians.length} teknisi</Badge></div>
                    {technicians.length === 0 ? <p className="text-sm text-muted-foreground text-center py-8">Belum ada teknisi terdaftar</p> : (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {technicians.map(tech => {
                                const techTasks = tasks.filter(t => t.assignedToId === tech.id);
                                const completed = techTasks.filter(t => t.status === "completed").length;
                                const rate = techTasks.length > 0 ? Math.round((completed / techTasks.length) * 100) : 0;
                                return (
                                    <motion.div key={tech.id} className="p-4 rounded-xl bg-accent/30 border border-border/50" whileHover={{ y: -2 }}>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">{tech.name.charAt(0)}</div>
                                            <div><p className="font-medium text-sm">{tech.name}</p><p className="text-xs text-muted-foreground">{tech.email}</p></div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs"><span className="text-muted-foreground">Tugas</span><span>{techTasks.length}</span></div>
                                            <Progress value={rate} className="h-1.5" />
                                            <div className="flex justify-between text-xs"><span className="text-muted-foreground">Completion</span><span>{rate}%</span></div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </SpotlightCard>
            </AnimatedContent>

            <AnimatedContent delay={0.45}>
                <SpotlightCard className="p-5">
                    <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Semua User</h3><Badge variant="outline" className="text-xs">{users.length} user</Badge></div>
                    <div className="space-y-2">
                        {users.map(u => (
                            <div key={u.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/20 hover:bg-accent/40 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">{u.name.charAt(0)}</div>
                                    <div><p className="text-sm font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                                </div>
                                <Badge variant="outline" className="text-xs capitalize">{u.role}</Badge>
                            </div>
                        ))}
                    </div>
                </SpotlightCard>
            </AnimatedContent>
        </div>
    );
}
