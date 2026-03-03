import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/stats — dashboard statistics
export async function GET() {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const role = (session.user as any).role;

    const where: any = { deleteApproved: false };
    if (role === "technician") {
        where.assignedToId = userId;
    }

    const now = new Date();
    const fiveDaysLater = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);

    const [total, active, completed, overdue, warning, deleteRequests] = await Promise.all([
        prisma.task.count({ where }),
        prisma.task.count({ where: { ...where, status: { in: ["pending", "in_progress"] } } }),
        prisma.task.count({ where: { ...where, status: "completed" } }),
        prisma.task.count({
            where: {
                ...where,
                status: { notIn: ["completed", "cancelled"] },
                deadline: { lt: now },
            },
        }),
        prisma.task.count({
            where: {
                ...where,
                status: { notIn: ["completed", "cancelled"] },
                deadline: { gte: now, lte: fiveDaysLater },
            },
        }),
        prisma.task.count({
            where: { ...where, deleteRequested: true, deleteApproved: false },
        }),
    ]);

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const unreadNotifications = await prisma.notification.count({
        where: { userId, read: false },
    });

    return NextResponse.json({
        total,
        active,
        completed,
        overdue,
        warning,
        completionRate,
        unreadNotifications,
        deleteRequests,
    });
}
