import Link from "next/link";
import { redirect } from "next/navigation";
import { DemoPreview } from "@/components/demo-preview";
import { BookingForm } from "@/components/booking-form";

export const dynamic = "force-dynamic";

const timeZone = process.env.BUSINESS_TIME_ZONE ?? "America/Sao_Paulo";

function getTodayInBusinessTimeZone(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = new Map(parts.map(({ type, value }) => [type, value]));
  return `${values.get("year")}-${values.get("month")}-${values.get("day")}`;
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ serviceId?: string | string[] }>;
}) {
  const { serviceId: requestedServiceId } = await searchParams;
  if (process.env.VERCEL === "1") {
    return <DemoPreview mode="booking" serviceId={requestedServiceId} />;
  }

  const [{ getAuthenticatedUser }, { prisma }] = await Promise.all([
    import("@/lib/auth"),
    import("@/lib/prisma"),
  ]);
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?callbackUrl=%2Fagendar");
  }
  if (user.role !== "CLIENT") {
    redirect("/admin");
  }

  const [services, barbers] = await Promise.all([
    prisma.service.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: {
        id: true,
        nome: true,
        preco: true,
        duracaoMinutos: true,
      },
    }),
    prisma.barber.findMany({
      where: { ativo: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
  ]);
  const initialServiceId =
    typeof requestedServiceId === "string" &&
    services.some((service) => service.id === requestedServiceId)
      ? requestedServiceId
      : "";

  return (
    <main className="auth-page">
      <section className="auth-card booking-card">
        <Link href="/dashboard" className="auth-brand">
          ← Minha conta
        </Link>
        <h1>Agende seu horário</h1>
        <p className="auth-description">
          Escolha o serviço, o barbeiro e a data para consultar os horários livres.
        </p>

        {services.length === 0 || barbers.length === 0 ? (
          <p className="booking-message" role="status">
            Ainda não há serviços ou barbeiros disponíveis para agendamento.
          </p>
        ) : (
          <BookingForm
            services={services.map((service) => ({
              id: service.id,
              nome: service.nome,
              preco: new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(Number(service.preco)),
              duracaoMinutos: service.duracaoMinutos,
            }))}
            barbers={barbers}
            timeZone={timeZone}
            initialDate={getTodayInBusinessTimeZone()}
            initialServiceId={initialServiceId}
          />
        )}
      </section>
    </main>
  );
}
