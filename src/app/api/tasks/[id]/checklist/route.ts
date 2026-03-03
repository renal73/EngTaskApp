import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PATCH /api/tasks/[id]/checklist — update checklist item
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
    const { checklistId, checked } = body;

    if (!checklistId || checked === undefined) {
        return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const checklist = await prisma.checklist.findFirst({
        where: { id: checklistId, taskId: id },
    });

    if (!checklist) {
        return NextResponse.json({ error: "Checklist not found" }, { status: 404 });
    }

    const updated = await prisma.checklist.update({
        where: { id: checklistId },
        data: { checked },
    });

    return NextResponse.json(updated);
}
