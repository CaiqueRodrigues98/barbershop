import { prisma } from "../src/lib/prisma";
import { serviceCatalog } from "../src/lib/service-catalog";

async function main() {
  const barber = await prisma.barber.upsert({
    where: { id: "barber-principal-dev" },
    update: {},
    create: {
      id: "barber-principal-dev",
      nome: "Barbeiro Principal",
      workingHours: {
        create: [1, 2, 3, 4, 5, 6].map((diaSemana) => ({
          diaSemana,
          inicioMinuto: 9 * 60,
          fimMinuto: 18 * 60,
        })),
      },
    },
  });

  for (const service of serviceCatalog) {
    await prisma.service.upsert({
      where: { id: service.id },
      update: {
        nome: service.nome,
        descricao: service.descricao,
        preco: service.preco,
        duracaoMinutos: service.duracaoMinutos,
      },
      create: service,
    });
  }

  console.info(`Seed concluído. Barbeiro inicial: ${barber.nome}.`);
}

main()
  .catch((error: unknown) => {
    console.error("Falha ao executar o seed do banco de dados:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
