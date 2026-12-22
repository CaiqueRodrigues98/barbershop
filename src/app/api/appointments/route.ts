import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAppointmentSchema } from "@/schemas/appointments";
import {
  getAvailableSlots,
  SchedulingError,
} from "@/server/appointments";

const noStoreHeaders = { "Cache-Control": "no-store" };

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return false;
  }

  try {
    const expectedOrigin = process.env.NEXTAUTH_URL ?? request.url;
    return new URL(origin).origin === new URL(expectedOrigin).origin;
  } catch {
    return false;
  }
}

function isAppointmentOverlap(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2004") {
    return false;
  }

  return JSON.stringify(error.meta ?? {}).includes("Appointment_barber_no_overlap");
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { message: "Origem da requisição inválida." },
      { status: 403, headers: noStoreHeaders },
    );
  }

  const user = await getAuthenticatedUser();
  if (!user || user.role !== "CLIENT") {
    return NextResponse.json(
      { message: "Entre na sua conta de cliente para agendar." },
      { status: 401, headers: noStoreHeaders },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "O corpo da requisição não contém JSON válido." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const parsed = createAppointmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Confira os dados informados." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const inicio = new Date(parsed.data.inicio);
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.BUSINESS_TIME_ZONE ?? "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const dateParts = new Map(
    formatter.formatToParts(inicio).map(({ type, value }) => [type, value]),
  );
  const date = `${dateParts.get("year")}-${dateParts.get("month")}-${dateParts.get("day")}`;

  try {
    const appointment = await prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT "id" FROM "Service" WHERE "id" = ${parsed.data.serviceId} FOR SHARE
      `;
      await transaction.$queryRaw`
        SELECT "id" FROM "Barber" WHERE "id" = ${parsed.data.barberId} FOR SHARE
      `;
      await transaction.$queryRaw`
        SELECT "id" FROM "WorkingHours"
        WHERE "barberId" = ${parsed.data.barberId}
          AND "diaSemana" = ${new Date(`${date}T00:00:00.000Z`).getUTCDay()}
        FOR SHARE
      `;

      const slots = await getAvailableSlots(
        {
          serviceId: parsed.data.serviceId,
          barberId: parsed.data.barberId,
          date,
        },
        transaction,
      );
      const slot = slots.find(
        (available) => available.inicio.getTime() === inicio.getTime(),
      );

      if (!slot) {
        throw new SchedulingError(
          "Esse horário não está mais disponível. Atualize os horários e escolha outro.",
          "UNAVAILABLE_SLOT",
        );
      }

      const [{ now }] = await transaction.$queryRaw<Array<{ now: Date }>>`
        SELECT clock_timestamp() AS "now"
      `;
      if (slot.inicio <= now) {
        throw new SchedulingError(
          "Esse horário já passou. Escolha um horário futuro.",
          "UNAVAILABLE_SLOT",
        );
      }

      return transaction.appointment.create({
        data: {
          userId: user.id,
          barberId: parsed.data.barberId,
          serviceId: parsed.data.serviceId,
          inicio: slot.inicio,
          fim: slot.fim,
          status: "PENDING",
        },
        select: {
          id: true,
          inicio: true,
          fim: true,
          status: true,
          barber: { select: { nome: true } },
          service: { select: { nome: true } },
        },
      });
    });

    return NextResponse.json(
      {
        appointment: {
          ...appointment,
          inicio: appointment.inicio.toISOString(),
          fim: appointment.fim.toISOString(),
        },
      },
      { status: 201, headers: noStoreHeaders },
    );
  } catch (error) {
    if (error instanceof SchedulingError) {
      return NextResponse.json(
        { message: error.message },
        {
          status: error.code === "UNAVAILABLE_SLOT" ? 409 : 400,
          headers: noStoreHeaders,
        },
      );
    }

    if (isAppointmentOverlap(error)) {
      return NextResponse.json(
        { message: "Esse horário acabou de ser reservado. Atualize os horários e escolha outro." },
        { status: 409, headers: noStoreHeaders },
      );
    }

    console.error("Falha ao criar agendamento:", error);
    return NextResponse.json(
      { message: "Não foi possível concluir o agendamento agora." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
