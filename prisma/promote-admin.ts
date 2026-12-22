import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { z } from "zod";

async function main() {
  const emailResult = z.string().trim().email().safeParse(process.argv[2] ?? "");
  if (!emailResult.success) {
    throw new Error("Uso: npm run db:promote-admin -- email@exemplo.com");
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("A variável DATABASE_URL não foi definida.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: databaseUrl }),
  });

  try {
    const user = await prisma.user.update({
      where: { email: emailResult.data.toLowerCase() },
      data: { role: "ADMIN" },
      select: { email: true, role: true },
    });
    console.info(`Papel atualizado: ${user.email} (${user.role}).`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new Error("Não existe usuário cadastrado com esse e-mail.");
    }

    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    "Não foi possível promover o usuário a administrador:",
    error instanceof Error ? error.message : error,
  );
  process.exitCode = 1;
});
