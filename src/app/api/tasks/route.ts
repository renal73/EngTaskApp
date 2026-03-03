import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/tasks — list tasks
export async function GET(req: NextRequest) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const role = (session.user as any).role;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const where: any = {
        deleteApproved: false, // hide deleted tasks
    };

    // Technician sees only their tasks
    if (role === "technician") {
        where.assignedToId = userId;
    }

    if (status && status !== "all") {
        where.status = status;
    }
    if (category && category !== "all") {
        where.category = category;
    }
    if (search) {
        where.title = { contains: search };
    }

    const tasks = await prisma.task.findMany({
        where,
        include: {
            assignedTo: {
                select: { id: true, name: true, email: true, role: true },
            },
            createdBy: {
                select: { id: true, name: true },
            },
            checklists: true,
        },
        orderBy: { deadline: "asc" },
    });

    return NextResponse.json(tasks);
}

// POST /api/tasks — create task (supervisor/admin only)
export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== "admin" && role !== "supervisor") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const {
        title,
        description,
        location,
        category,
        priority,
        assignedToId,
        startDate,
        deadline,
        recurring,
        checklists,
    } = body;

    if (!title || !location || !category || !assignedToId || !startDate || !deadline) {
        return NextResponse.json(
            { error: "Missing required fields" },
            { status: 400 }
        );
    }

    const task = await prisma.task.create({
        data: {
            title,
            description: description || null,
            location,
            category,
            priority: priority || "medium",
            assignedToId,
            createdById: (session.user as any).id,
            startDate: new Date(startDate),
            deadline: new Date(deadline),
            recurring: recurring || null,
            checklists: checklists?.length
                ? {
                    create: checklists.map((c: { label: string }) => ({
                        label: c.label,
                        checked: false,
                    })),
                }
                : undefined,
        },
        include: {
            assignedTo: { select: { id: true, name: true } },
            checklists: true,
        },
    });

    // Create notification for assigned technician
    await prisma.notification.create({
        data: {
            userId: assignedToId,
            type: "new_task",
            title: "Tugas Baru",
            message: `Anda mendapat tugas baru: ${title}`,
            taskId: task.id,
        },
    });

    return NextResponse.json(task, { status: 201 });
}
