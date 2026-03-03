import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/tasks/[id]
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const task = await prisma.task.findUnique({
        where: { id },
        include: {
            assignedTo: { select: { id: true, name: true, email: true, role: true } },
            createdBy: { select: { id: true, name: true, role: true } },
            checklists: true,
            taskLogs: { orderBy: { completedAt: "desc" } },
        },
    });

    if (!task) {
        return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json(task);
}

// PATCH /api/tasks/[id] — update task
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) {
        return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Build update data
    const updateData: any = {};
    const allowedFields = [
        "title", "description", "location", "category", "priority",
        "status", "deadline", "startDate", "recurring", "assignedToId",
    ];

    for (const field of allowedFields) {
        if (body[field] !== undefined) {
            if (field === "deadline" || field === "startDate") {
                updateData[field] = new Date(body[field]);
            } else {
                updateData[field] = body[field];
            }
        }
    }

    if (body.status === "completed") {
        updateData.completedAt = new Date();
    }

    const updated = await prisma.task.update({
        where: { id },
        data: updateData,
        include: {
            assignedTo: { select: { id: true, name: true } },
            checklists: true,
        },
    });

    // Status change notification
    if (body.status && body.status !== task.status) {
        const statusLabels: Record<string, string> = {
            pending: "Menunggu",
            in_progress: "Dikerjakan",
            completed: "Selesai",
            overdue: "Overdue",
        };

        // Notify relevant users
        const notifyUserId = task.assignedToId;
        await prisma.notification.create({
            data: {
                userId: notifyUserId,
                type: "status_change",
                title: "Status Berubah",
                message: `${task.title} → ${statusLabels[body.status] || body.status}`,
                taskId: id,
            },
        });
    }

    return NextResponse.json(updated);
}

// DELETE /api/tasks/[id] — request deletion
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const role = (session.user as any).role;
    const userId = (session.user as any).id;

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) {
        return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Supervisor/Admin can directly delete
    if (role === "supervisor" || role === "admin") {
        await prisma.task.delete({ where: { id } });
        return NextResponse.json({ message: "Task deleted" });
    }

    // Technician can only request deletion
    await prisma.task.update({
        where: { id },
        data: { deleteRequested: true },
    });

    // Notify all supervisors
    const supervisors = await prisma.user.findMany({
        where: { role: { in: ["supervisor", "admin"] } },
    });

    for (const sup of supervisors) {
        await prisma.notification.create({
            data: {
                userId: sup.id,
                type: "delete_request",
                title: "Permintaan Hapus Tugas",
                message: `Teknisi meminta penghapusan: ${task.title}`,
                taskId: id,
            },
        });
    }

    return NextResponse.json({ message: "Delete request submitted" });
}
