import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/notifications
export async function GET() {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
    });

    return NextResponse.json(notifications);
}

// PATCH /api/notifications — mark read
export async function PATCH(req: NextRequest) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();
    const { notificationId, markAllRead } = body;

    if (markAllRead) {
        await prisma.notification.updateMany({
            where: { userId, read: false },
            data: { read: true },
        });
        return NextResponse.json({ message: "All marked as read" });
    }

    if (notificationId) {
        await prisma.notification.update({
            where: { id: notificationId },
            data: { read: !body.currentRead },
        });
        return NextResponse.json({ message: "Notification updated" });
    }

    return NextResponse.json({ error: "Bad request" }, { status: 400 });
}
