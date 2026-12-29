import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { getAuthenticatedUser } from "@/lib/auth";

export default async function ClientDashboardPage() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }
  if (user.role !== "CLIENT") {
    redirect("/admin");
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand">
          Barbearia Shop
        </Link>
        <h1>Olá, {user.nome}</h1>
        <p className="auth-description">
          Consulte os serviços e encontre um horário que funcione para você.
        </p>
        <Link href="/agendar" className="auth-submit booking-dashboard-link">
          Agendar horário
        </Link>
        <Link href="/" className="dashboard-home-link">
          Voltar à página inicial <span aria-hidden="true">→</span>
        </Link>
        <SignOutButton />
      </section>
    </main>
  );
}
