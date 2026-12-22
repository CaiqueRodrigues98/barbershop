import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { AvailabilityQuery } from "@/schemas/appointments";

const SLOT_INTERVAL_MINUTES = 30;
const businessTimeZone = process.env.BUSINESS_TIME_ZONE ?? "America/Sao_Paulo";
type SchedulingClient = Pick<
  Prisma.TransactionClient,
  "service" | "barber" | "workingHours" | "appointment"
>;

type WallClock = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

export type AvailableSlot = {
  inicio: Date;
  fim: Date;
};

export class SchedulingError extends Error {
  constructor(
    message: string,
    readonly code: "INVALID_SELECTION" | "UNAVAILABLE_SLOT",
  ) {
    super(message);
    this.name = "SchedulingError";
  }
}

function getTimeZoneFormatter() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: businessTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

function getWallClock(date: Date, formatter: Intl.DateTimeFormat): WallClock {
  const parts = formatter.formatToParts(date);
  const values = new Map(parts.map(({ type, value }) => [type, value]));
  return {
    year: Number(values.get("year")),
    month: Number(values.get("month")),
    day: Number(values.get("day")),
    hour: Number(values.get("hour")),
    minute: Number(values.get("minute")),
  };
}

function wallClockToDate(
  wallClock: WallClock,
  formatter: Intl.DateTimeFormat,
): Date | null {
  const expectedUtc = Date.UTC(
    wallClock.year,
    wallClock.month - 1,
    wallClock.day,
    wallClock.hour,
    wallClock.minute,
  );
  let timestamp = expectedUtc;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const actual = getWallClock(new Date(timestamp), formatter);
    const actualAsUtc = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
    );
    const correction = expectedUtc - actualAsUtc;
    timestamp += correction;
    if (correction === 0) {
      break;
    }
  }

  const result = new Date(timestamp);
  const actual = getWallClock(result, formatter);
  if (
    actual.year !== wallClock.year ||
    actual.month !== wallClock.month ||
    actual.day !== wallClock.day ||
    actual.hour !== wallClock.hour ||
    actual.minute !== wallClock.minute
  ) {
    return null;
  }

  return result;
}

function getDayOfWeek(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

async function getSchedulingContext(
  query: AvailabilityQuery,
  database: SchedulingClient,
) {
  const [service, barber, workingHours] = await Promise.all([
    database.service.findFirst({
      where: { id: query.serviceId, ativo: true },
      select: { id: true, duracaoMinutos: true },
    }),
    database.barber.findFirst({
      where: { id: query.barberId, ativo: true },
      select: { id: true },
    }),
    database.workingHours.findUnique({
      where: {
        barberId_diaSemana: {
          barberId: query.barberId,
          diaSemana: getDayOfWeek(query.date),
        },
      },
      select: {
        inicioMinuto: true,
        fimMinuto: true,
        folga: true,
      },
    }),
  ]);

  if (!service || !barber || !workingHours) {
    throw new SchedulingError(
      "O serviço, barbeiro ou horário de trabalho não está disponível.",
      "INVALID_SELECTION",
    );
  }

  const inicioMinuto = workingHours.inicioMinuto;
  const fimMinuto = workingHours.fimMinuto;
  if (
    workingHours.folga ||
    inicioMinuto === null ||
    fimMinuto === null ||
    fimMinuto <= inicioMinuto
  ) {
    return null;
  }

  return {
    service,
    barber,
    workingHours: { inicioMinuto, fimMinuto },
  };
}

export async function getAvailableSlots(
  query: AvailabilityQuery,
  database: SchedulingClient = prisma,
): Promise<AvailableSlot[]> {
  const context = await getSchedulingContext(query, database);
  if (!context) {
    return [];
  }

  const formatter = getTimeZoneFormatter();
  const [year, month, day] = query.date.split("-").map(Number);
  const openingHour = Math.floor(context.workingHours.inicioMinuto / 60);
  const openingMinute = context.workingHours.inicioMinuto % 60;
  const closingHour = Math.floor(context.workingHours.fimMinuto / 60);
  const closingMinute = context.workingHours.fimMinuto % 60;
  const opening = wallClockToDate(
    { year, month, day, hour: openingHour, minute: openingMinute },
    formatter,
  );
  const closing = wallClockToDate(
    { year, month, day, hour: closingHour, minute: closingMinute },
    formatter,
  );

  if (!opening || !closing || closing <= opening) {
    return [];
  }

  const appointments = await database.appointment.findMany({
    where: {
      barberId: context.barber.id,
      status: { not: "CANCELED" },
      inicio: { lt: closing },
      fim: { gt: opening },
    },
    select: { inicio: true, fim: true },
    orderBy: { inicio: "asc" },
  });

  const slots: AvailableSlot[] = [];
  for (
    let startMinute = context.workingHours.inicioMinuto;
    startMinute + context.service.duracaoMinutos <=
    context.workingHours.fimMinuto;
    startMinute += SLOT_INTERVAL_MINUTES
  ) {
    const start = wallClockToDate(
      {
        year,
        month,
        day,
        hour: Math.floor(startMinute / 60),
        minute: startMinute % 60,
      },
      formatter,
    );
    const endMinute = startMinute + context.service.duracaoMinutos;
    const end = wallClockToDate(
      {
        year,
        month,
        day,
        hour: Math.floor(endMinute / 60),
        minute: endMinute % 60,
      },
      formatter,
    );

    if (!start || !end || start <= new Date() || end > closing) {
      continue;
    }

    const overlaps = appointments.some(
      (appointment) => appointment.inicio < end && appointment.fim > start,
    );
    if (!overlaps) {
      slots.push({ inicio: start, fim: end });
    }
  }

  return slots;
}
