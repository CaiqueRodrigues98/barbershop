import Link from "next/link";
import { serviceCatalog } from "@/lib/service-catalog";

type DemoPreviewMode = "login" | "register" | "booking";

const pageCopy: Record<
  Exclude<DemoPreviewMode, "booking">,
  { title: string; description: string; notice: string; actionHref: string; actionLabel: string }
> = {
  login: {
    title: "Acesso demonstrativo",
    description: "Esta prévia mostra a navegação da plataforma, sem autenticar contas.",
    notice: "Não informe senha nesta demonstração. O login funcional está disponível localmente.",
    actionHref: "/agendar",
    actionLabel: "Ver prévia do agendamento",
  },
  register: {
    title: "Cadastro demonstrativo",
    description: "Conheça a experiência de acesso sem enviar ou guardar dados pessoais.",
    notice: "O cadastro não é processado nesta prévia. Teste o fluxo completo na aplicação local.",
    actionHref: "/login",
    actionLabel: "Ver acesso demonstrativo",
  },
};

function formatPrice(price: string): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(price));
}

export function DemoPreview({
  mode,
  serviceId,
}: {
  mode: DemoPreviewMode;
  serviceId?: string | string[];
}) {
  const isBooking = mode === "booking";
  const selectedService =
    typeof serviceId === "string"
      ? serviceCatalog.find((service) => service.id === serviceId)
      : undefined;
  const service = selectedService ?? serviceCatalog[0];
  const copy = isBooking
    ? {
        title: "Prévia de agendamento",
        description: "Veja um exemplo de como o resumo do horário aparece para o cliente.",
        notice:
          "Este horário é apenas ilustrativo: não consulta disponibilidade e não cria uma reserva.",
        actionHref: "/#servicos",
        actionLabel: "Voltar aos serviços",
      }
    : pageCopy[mode];

  return (
    <main className="auth-page">
      <section className="auth-card booking-card">
        <Link href="/" className="auth-brand">
          ← Barbearia Shop
        </Link>
        <h1>{copy.title}</h1>
        <p className="auth-description">{copy.description}</p>

        {isBooking && (
          <dl className="demo-booking-summary">
            <div>
              <dt>Serviço</dt>
              <dd>{service.nome}</dd>
            </div>
            <div>
              <dt>Valor de demonstração</dt>
              <dd>{formatPrice(service.preco)}</dd>
            </div>
            <div>
              <dt>Profissional</dt>
              <dd>Barbeiro Principal</dd>
            </div>
            <div>
              <dt>Horário de exemplo</dt>
              <dd>10h00 — não reservado</dd>
            </div>
          </dl>
        )}

        <p className="booking-message" role="status">
          {copy.notice}
        </p>
        <Link href={copy.actionHref} className="btn">
          {copy.actionLabel}
        </Link>
      </section>
    </main>
  );
}
