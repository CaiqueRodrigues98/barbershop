import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { getAuthenticatedUser } from "@/lib/auth";

export default async function AdminPage() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/admin/login");
  }
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand">
          Barbearia Shop
        </Link>
        <h1>Painel administrativo</h1>
        <p className="auth-description">
          Acesso autorizado para {user.nome}.
        </p>
        <SignOutButton />
      </section>
    </main>
  );
}
