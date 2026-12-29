"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import { loginSchema, registerFormSchema } from "@/schemas/auth";

type AuthFormMode = "login" | "register" | "admin";

type AuthFormProps = {
  mode: AuthFormMode;
};

const authFormCopy = {
  login: {
    title: "Bem-vindo de volta",
    description: "Entre na sua conta para continuar.",
    submit: "Entrar",
  },
  register: {
    title: "Crie sua conta",
    description: "Cadastre-se para acompanhar seus agendamentos.",
    submit: "Criar conta",
  },
  admin: {
    title: "Acesso administrativo",
    description: "Entre com uma conta autorizada de administrador.",
    submit: "Entrar como administrador",
  },
} satisfies Record<AuthFormMode, { title: string; description: string; submit: string }>;

export function AuthForm({ mode }: AuthFormProps) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const copy = authFormCopy[mode];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const senha = String(formData.get("senha") ?? "");
    const defaultCallbackUrl = mode === "admin" ? "/admin" : "/dashboard";
    const requestedCallbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    const callbackUrl =
      requestedCallbackUrl?.startsWith("/") && !requestedCallbackUrl.startsWith("//")
        ? requestedCallbackUrl
        : defaultCallbackUrl;
    let normalizedEmail = email;

    if (mode === "register") {
      const parsed = registerFormSchema.safeParse({
        nome: formData.get("nome"),
        email,
        telefone: formData.get("telefone") || undefined,
        senha,
        confirmarSenha: formData.get("confirmarSenha"),
      });

      if (!parsed.success) {
        setMessage(parsed.error.issues[0]?.message ?? "Confira os dados informados.");
        return;
      }
      normalizedEmail = parsed.data.email;

      setIsSubmitting(true);
      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nome: parsed.data.nome,
            email: parsed.data.email,
            telefone: parsed.data.telefone,
            senha: parsed.data.senha,
          }),
        });
        const result: { message?: string } = await response.json();

        if (!response.ok) {
          setMessage(result.message ?? "Não foi possível criar sua conta.");
          return;
        }
      } catch {
        setMessage("Não foi possível conectar ao servidor. Tente novamente.");
        return;
      } finally {
        setIsSubmitting(false);
      }
    } else {
      const parsed = loginSchema.safeParse({ email, senha });
      if (!parsed.success) {
        setMessage(parsed.error.issues[0]?.message ?? "Confira suas credenciais.");
        return;
      }
      normalizedEmail = parsed.data.email;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn(mode === "admin" ? "admin-login" : "client-login", {
        email: normalizedEmail,
        senha,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setMessage(
          result.error.includes("RATE_LIMITED")
            ? "Muitas tentativas. Aguarde antes de tentar novamente."
            : "E-mail ou senha inválidos.",
        );
        return;
      }

      window.location.assign(result?.url ?? callbackUrl);
    } catch {
      setMessage("Não foi possível entrar agora. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link href="/" className="auth-brand">
          Barbearia Shop
        </Link>
        <h1 id="auth-title">{copy.title}</h1>
        <p className="auth-description">{copy.description}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <label>
                Nome
                <input
                  name="nome"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </label>
              <label>
                Telefone <span>(opcional)</span>
                <input
                  name="telefone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  pattern="[+]?[0-9\\s().-]{7,30}"
                  title="Use 7 a 15 dígitos; espaços, parênteses, pontos e hífens são permitidos."
                />
              </label>
            </>
          )}
          <label>
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
          <label>
            Senha
            <input
              name="senha"
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              minLength={mode === "register" ? 12 : undefined}
              maxLength={256}
              required
            />
            {mode === "register" && (
              <span>A senha deve ter pelo menos 12 caracteres e no máximo 72 bytes.</span>
            )}
          </label>
          {mode === "register" && (
            <label>
              Confirme sua senha
              <input
                name="confirmarSenha"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={256}
                required
              />
            </label>
          )}

          {message && (
            <p className="auth-message" role="alert">
              {message}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={isSubmitting}>
            {isSubmitting ? "Aguarde..." : copy.submit}
          </button>
        </form>

        {mode === "login" && (
          <p className="auth-switch">
            Ainda não tem conta? <Link href="/register">Cadastre-se</Link>
          </p>
        )}
        {mode === "register" && (
          <p className="auth-switch">
            Já tem conta? <Link href="/login">Entrar</Link>
          </p>
        )}
        {mode === "admin" && (
          <p className="auth-switch">
            <Link href="/login">Acesso de cliente</Link>
          </p>
        )}
      </section>
    </main>
  );
}
