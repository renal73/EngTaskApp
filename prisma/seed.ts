import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash("admin123", 12);

    const admin = await prisma.user.upsert({
        where: { email: "admin@engtask.com" },
        update: {},
        create: {
            name: "Administrator",
            email: "admin@engtask.com",
            password: hashedPassword,
            role: "admin",
        },
    });

    console.log("✅ Seed completed");
    console.log(`   Admin user: ${admin.email} (password: admin123)`);
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
