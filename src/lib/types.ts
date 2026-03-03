// Type definitions and helper functions (no mock data)

export type UserRole = "technician" | "supervisor" | "admin";

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    phone?: string | null;
    createdAt: string;
}

export type TaskCategory = "preventive" | "corrective" | "inspection" | "emergency";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type TaskStatus = "pending" | "in_progress" | "completed" | "overdue" | "cancelled";
export type UrgencyLevel = "normal" | "warning" | "overdue";

export interface ChecklistItem {
    id: string;
    label: string;
    checked: boolean;
    taskId: string;
}

export interface Task {
    id: string;
    title: string;
    description: string | null;
    location: string;
    category: TaskCategory;
    priority: TaskPriority;
    status: TaskStatus;
    deadline: string;
    startDate: string;
    recurring: string | null;
    completedAt: string | null;
    deleteRequested: boolean;
    deleteApproved: boolean;
    createdAt: string;
    updatedAt: string;
    assignedToId: string;
    createdById: string;
    assignedTo: { id: string; name: string; email?: string; role?: string };
    createdBy: { id: string; name: string; role?: string };
    checklists: ChecklistItem[];
}

export interface Notification {
    id: string;
    userId: string;
    type: "deadline_warning" | "new_task" | "overdue" | "status_change" | "delete_request";
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    taskId?: string | null;
}

export interface Stats {
    total: number;
    active: number;
    completed: number;
    overdue: number;
    warning: number;
    completionRate: number;
    unreadNotifications: number;
    deleteRequests: number;
}

// Helper functions
export function getUrgencyLevel(deadline: string): UrgencyLevel {
    const now = new Date();
    const dl = new Date(deadline);
    const diffDays = Math.ceil((dl.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return "overdue";
    if (diffDays <= 5) return "warning";
    return "normal";
}

export function getUrgencyColor(level: UrgencyLevel): string {
    switch (level) {
        case "overdue": return "text-red-500";
        case "warning": return "text-amber-500";
        case "normal": return "text-emerald-500";
    }
}

export function getUrgencyBg(level: UrgencyLevel): string {
    switch (level) {
        case "overdue": return "bg-red-500/10 border-red-500/30";
        case "warning": return "bg-amber-500/10 border-amber-500/30";
        case "normal": return "bg-emerald-500/10 border-emerald-500/30";
    }
}

export function getCategoryLabel(cat: TaskCategory): string {
    return { preventive: "Preventive Maintenance", corrective: "Corrective Maintenance", inspection: "Inspection", emergency: "Emergency Repair" }[cat];
}

export function getCategoryColor(cat: TaskCategory): string {
    return {
        preventive: "bg-blue-500/10 text-blue-500 border-blue-500/30",
        corrective: "bg-orange-500/10 text-orange-500 border-orange-500/30",
        inspection: "bg-purple-500/10 text-purple-500 border-purple-500/30",
        emergency: "bg-red-500/10 text-red-500 border-red-500/30",
    }[cat];
}

export function getPriorityColor(priority: TaskPriority): string {
    return {
        low: "bg-slate-500/10 text-slate-400 border-slate-500/30",
        medium: "bg-blue-500/10 text-blue-400 border-blue-500/30",
        high: "bg-amber-500/10 text-amber-400 border-amber-500/30",
        critical: "bg-red-500/10 text-red-400 border-red-500/30",
    }[priority];
}

export function getStatusLabel(status: TaskStatus): string {
    return { pending: "Menunggu", in_progress: "Dikerjakan", completed: "Selesai", overdue: "Overdue", cancelled: "Dibatalkan" }[status];
}

export function getStatusColor(status: TaskStatus): string {
    return {
        pending: "bg-slate-500/10 text-slate-400 border-slate-500/30",
        in_progress: "bg-blue-500/10 text-blue-400 border-blue-500/30",
        completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
        overdue: "bg-red-500/10 text-red-400 border-red-500/30",
        cancelled: "bg-gray-500/10 text-gray-400 border-gray-500/30",
    }[status];
}

export function getDaysUntilDeadline(deadline: string): number {
    const now = new Date();
    return Math.ceil((new Date(deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}
