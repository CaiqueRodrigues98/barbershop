import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/schemas/auth";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const ipLimit = await consumeRateLimit("register-ip", ip, 10);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { message: "Muitas tentativas. Tente novamente mais tarde." },
        {
          status: 429,
          headers: {
            ...noStoreHeaders,
            "Retry-After": String(ipLimit.retryAfterSeconds),
          },
        },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "O corpo da requisição não contém JSON válido." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Confira os dados informados." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    const emailLimit = await consumeRateLimit(
      "register-email",
      parsed.data.email,
      3,
      60 * 60 * 1000,
    );
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { message: "Muitas tentativas para este e-mail. Tente mais tarde." },
        {
          status: 429,
          headers: {
            ...noStoreHeaders,
            "Retry-After": String(emailLimit.retryAfterSeconds),
          },
        },
      );
    }

    const senhaHash = await hash(parsed.data.senha, 12);
    const user = await prisma.user.create({
      data: {
        nome: parsed.data.nome,
        email: parsed.data.email,
        telefone: parsed.data.telefone,
        senhaHash,
        role: "CLIENT",
      },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json(
      { user },
      { status: 201, headers: noStoreHeaders },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "Já existe uma conta com este e-mail." },
        { status: 409, headers: noStoreHeaders },
      );
    }

    console.error("Falha ao cadastrar cliente:", error);
    return NextResponse.json(
      { message: "Não foi possível concluir o cadastro agora." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
