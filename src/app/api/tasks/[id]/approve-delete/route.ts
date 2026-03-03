import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/tasks/[id]/approve-delete — supervisor approves task deletion
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== "supervisor" && role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) {
        return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Hard delete the task
    await prisma.task.delete({ where: { id } });

    return NextResponse.json({ message: "Task deleted successfully" });
}
