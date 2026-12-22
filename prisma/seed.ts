import { prisma } from "../src/lib/prisma";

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

  const services = [
    {
      id: "service-cabelo",
      nome: "Corte masculino",
      descricao: "Corte na tesoura, máquina ou degradê, definido de acordo com o estilo desejado.",
      preco: "80.00",
      duracaoMinutos: 45,
    },
    {
      id: "service-barba",
      nome: "Barba",
      descricao: "Desenho e cuidado para manter a barba alinhada e com personalidade.",
      preco: "40.00",
      duracaoMinutos: 30,
    },
    {
      id: "service-hidratacao",
      nome: "Hidratação capilar",
      descricao: "Tratamento cosmético para melhorar a maciez e o brilho dos fios.",
      preco: "60.00",
      duracaoMinutos: 45,
    },
    {
      id: "service-combo-cabelo-barba",
      nome: "Combo corte e barba",
      descricao: "Corte e modelagem da barba reunidos em um único agendamento.",
      preco: "110.00",
      duracaoMinutos: 75,
    },
    {
      id: "service-corte-maquina",
      nome: "Corte na máquina",
      descricao: "Corte realizado com máquina e pentes, conforme o comprimento combinado.",
      preco: "55.00",
      duracaoMinutos: 30,
    },
    {
      id: "service-acabamento",
      nome: "Acabamento e pezinho",
      descricao: "Manutenção do contorno, nuca e costeletas entre cortes.",
      preco: "25.00",
      duracaoMinutos: 15,
    },
    {
      id: "service-design-sobrancelha",
      nome: "Design de sobrancelha",
      descricao: "Limpeza e alinhamento dos fios, respeitando o desenho natural.",
      preco: "25.00",
      duracaoMinutos: 15,
    },
    {
      id: "service-barboterapia",
      nome: "Barboterapia",
      descricao: "Cuidado da barba com preparação da pele, toalha quente e finalização.",
      preco: "70.00",
      duracaoMinutos: 45,
    },
    {
      id: "service-camuflagem",
      nome: "Camuflagem de fios",
      descricao: "Coloração para suavizar a aparência dos fios brancos no cabelo ou na barba.",
      preco: "85.00",
      duracaoMinutos: 60,
    },
    {
      id: "service-alisamento",
      nome: "Alisamento capilar",
      descricao: "Procedimento de alinhamento dos fios, sujeito à avaliação do profissional.",
      preco: "150.00",
      duracaoMinutos: 90,
    },
  ];

  for (const service of services) {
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
