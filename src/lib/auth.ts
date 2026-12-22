import "server-only";

import { compare } from "bcryptjs";
import { UserRole } from "@prisma/client";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getServerSession } from "next-auth";
import { loginSchema } from "@/schemas/auth";
import { isLoginRateLimited } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

const sessionMaxAge = 8 * 60 * 60;
const dummyPasswordHash =
  "$2b$12$iGivok1COp6kE0l9fX3yyeNHhg5iGAZWoKe1wiVLUfJBbjTzjXmIm";
const nextAuthSecret = process.env.NEXTAUTH_SECRET;
type CredentialsAuthorize = NonNullable<
  Parameters<typeof CredentialsProvider>[0]["authorize"]
>;

if (!nextAuthSecret && process.env.VERCEL !== "1") {
  throw new Error("A variável NEXTAUTH_SECRET não foi definida.");
}

async function authorizeForRole(
  credentials: Parameters<CredentialsAuthorize>[0],
  request: Parameters<CredentialsAuthorize>[1],
  requiredRole: UserRole,
) {
  const parsed = loginSchema.safeParse({
    email: credentials?.email,
    senha: credentials?.senha,
  });

  if (!parsed.success) {
    return null;
  }

  try {
    if (await isLoginRateLimited(request.headers ?? {}, parsed.data.email)) {
      throw new Error("RATE_LIMITED");
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        nome: true,
        email: true,
        senhaHash: true,
        role: true,
      },
    });

    const passwordMatches = await compare(
      parsed.data.senha,
      user?.senhaHash ?? dummyPasswordHash,
    );
    if (!user || user.role !== requiredRole || !passwordMatches) {
      return null;
    }

    return {
      id: user.id,
      name: user.nome,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    if (error instanceof Error && error.message === "RATE_LIMITED") {
      throw error;
    }

    console.error("Falha ao autenticar usuário:", error);
    throw new Error("AUTHENTICATION_UNAVAILABLE");
  }
}

function createLoginProvider(id: string, name: string, role: UserRole) {
  return CredentialsProvider({
    id,
    name,
    credentials: {
      email: { label: "E-mail", type: "email" },
      senha: { label: "Senha", type: "password" },
    },
    authorize: (credentials, request) =>
      authorizeForRole(credentials, request, role),
  });
}

export const authOptions: NextAuthOptions = {
  secret: nextAuthSecret,
  useSecureCookies: process.env.NODE_ENV === "production",
  session: {
    strategy: "jwt",
    maxAge: sessionMaxAge,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    createLoginProvider("client-login", "Login de cliente", UserRole.CLIENT),
    createLoginProvider("admin-login", "Login administrativo", UserRole.ADMIN),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }

      return session;
    },
  },
};

export async function getAuthenticatedUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      nome: true,
      email: true,
      role: true,
    },
  });
}
