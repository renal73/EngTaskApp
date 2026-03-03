import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/tasks/[id]/complete — mark task completed
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { note, photoUrl } = body;

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) {
        return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Update task status
    const updated = await prisma.task.update({
        where: { id },
        data: { status: "completed", completedAt: new Date() },
    });

    // Create task log if note/photo provided
    if (note || photoUrl) {
        await prisma.taskLog.create({
            data: {
                taskId: id,
                note: note || null,
                photoUrl: photoUrl || null,
            },
        });
    }

    // Notify supervisor/creator
    if (task.createdById) {
        await prisma.notification.create({
            data: {
                userId: task.createdById,
                type: "status_change",
                title: "Tugas Selesai",
                message: `${task.title} telah diselesaikan`,
                taskId: id,
            },
        });
    }

    return NextResponse.json(updated);
}
