"use client";

import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MobileSidebar } from "./sidebar";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function Header() {
    const { data: session } = useSession();
    const user = session?.user as any;
    const initials = user?.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "?";
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        fetch("/api/stats").then(r => r.json()).then(d => setUnreadCount(d.unreadNotifications || 0)).catch(() => { });
    }, []);

    return (
        <motion.header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-4 lg:px-6 sticky top-0 z-40" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4, ease: "easeOut" }}>
            <div className="flex items-center gap-3">
                <MobileSidebar />
                <div className="hidden sm:flex items-center gap-2 bg-accent/50 rounded-lg px-3 py-1.5 w-[280px]">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Cari tugas..." className="border-0 bg-transparent h-7 p-0 text-sm focus-visible:ring-0 shadow-none" />
                </div>
            </div>
            <div className="flex items-center gap-2">
                <Link href="/notifications">
                    <Button variant="ghost" size="icon" className="relative">
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center font-bold">{unreadCount}</motion.span>
                        )}
                    </Button>
                </Link>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="flex items-center gap-2 px-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">{initials}</div>
                            <span className="hidden sm:inline text-sm font-medium">{user?.name?.split(" ")[0]}</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem disabled className="text-xs text-muted-foreground">{user?.email}</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-400" onClick={() => signOut({ callbackUrl: "/login" })}>Keluar</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </motion.header>
    );
}
