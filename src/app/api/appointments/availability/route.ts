import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { getAvailableSlots, SchedulingError } from "@/server/appointments";
import { availabilityQuerySchema } from "@/schemas/appointments";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "CLIENT") {
    return NextResponse.json(
      { message: "Entre na sua conta de cliente para consultar horários." },
      { status: 401, headers: noStoreHeaders },
    );
  }

  const url = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    serviceId: url.searchParams.get("serviceId"),
    barberId: url.searchParams.get("barberId"),
    date: url.searchParams.get("date"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Confira os dados informados." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  try {
    const slots = await getAvailableSlots(parsed.data);
    return NextResponse.json(
      {
        slots: slots.map(({ inicio, fim }) => ({
          inicio: inicio.toISOString(),
          fim: fim.toISOString(),
        })),
      },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    if (error instanceof SchedulingError) {
      return NextResponse.json(
        { message: error.message },
        { status: 400, headers: noStoreHeaders },
      );
    }

    console.error("Falha ao consultar horários disponíveis:", error);
    return NextResponse.json(
      { message: "Não foi possível consultar os horários agora." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
