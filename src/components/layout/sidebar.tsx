"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LayoutDashboard, ClipboardList, PlusCircle, Users, Bell, Zap, LogOut, ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion } from "framer-motion";

function getNavItems(role: string) {
    const items = [
        { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { label: "Daftar Tugas", href: "/tasks", icon: ClipboardList },
    ];
    if (role === "supervisor" || role === "admin") {
        items.push({ label: "Buat Tugas", href: "/tasks/create", icon: PlusCircle });
        items.push({ label: "Supervisor", href: "/supervisor", icon: Users });
    }
    items.push({ label: "Notifikasi", href: "/notifications", icon: Bell });
    return items;
}

function NavContent({ collapsed = false }: { collapsed?: boolean }) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const user = session?.user as any;
    const role = user?.role || "technician";
    const navItems = getNavItems(role);
    const initials = user?.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center gap-3 px-4 py-5">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/25">
                    <Zap className="w-5 h-5 text-white" />
                </div>
                {!collapsed && (
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">EngTask</h1>
                        <p className="text-[10px] text-muted-foreground -mt-1">Technician Productivity</p>
                    </motion.div>
                )}
            </div>
            <Separator className="mx-4 w-auto opacity-50" />
            <nav className="flex-1 px-3 py-4 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                    return (
                        <Link key={item.href} href={item.href}>
                            <motion.div className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200", isActive ? "bg-blue-500/10 text-blue-400 shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-accent")} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}>
                                <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "text-blue-400" : "")} />
                                {!collapsed && <span>{item.label}</span>}
                            </motion.div>
                        </Link>
                    );
                })}
            </nav>
            <div className="px-3 py-4">
                <Separator className="mb-4 opacity-50" />
                <div className="flex items-center gap-3 px-3 py-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">{initials}</div>
                    {!collapsed && (
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{user?.name}</p>
                            <p className="text-xs text-muted-foreground capitalize">{role}</p>
                        </div>
                    )}
                </div>
                {!collapsed && (
                    <Button variant="ghost" size="sm" className="w-full justify-start gap-2 mt-2 text-muted-foreground hover:text-red-400" onClick={() => signOut({ callbackUrl: "/login" })}>
                        <LogOut className="w-4 h-4" /> Keluar
                    </Button>
                )}
            </div>
        </div>
    );
}

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    return (
        <aside className={cn("hidden lg:flex flex-col h-screen border-r border-border bg-card/50 backdrop-blur-xl transition-all duration-300 relative", collapsed ? "w-[72px]" : "w-[260px]")}>
            <NavContent collapsed={collapsed} />
            <Button variant="ghost" size="icon" className="absolute -right-3 top-8 w-6 h-6 rounded-full border border-border bg-card shadow-md z-10" onClick={() => setCollapsed(!collapsed)}>
                {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
            </Button>
        </aside>
    );
}

export function MobileSidebar() {
    return (
        <Sheet>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden"><Menu className="w-5 h-5" /></Button></SheetTrigger>
            <SheetContent side="left" className="p-0 w-[260px]"><NavContent /></SheetContent>
        </Sheet>
    );
}
