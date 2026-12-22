"use client";

import { useState, type FormEvent } from "react";
import { contactMessageSchema } from "@/schemas/contact";

export function ContactSection() {
  const [feedback, setFeedback] = useState<{
    message: string;
    state: "error" | "success";
  } | null>(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWhatsAppUrl("");

    const formData = new FormData(event.currentTarget);
    const result = contactMessageSchema.safeParse({
      nome: formData.get("nome"),
      email: formData.get("email"),
      mensagem: formData.get("mensagem"),
    });

    if (!result.success) {
      setFeedback({
        message: result.error.issues[0]?.message ?? "Revise os dados informados.",
        state: "error",
      });
      return;
    }

    const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") ?? "";
    if (!/^\d{10,15}$/.test(phone)) {
      setFeedback({
        message: "O WhatsApp de atendimento desta unidade ainda não está configurado.",
        state: "error",
      });
      return;
    }

    const { nome, email, mensagem } = result.data;
    const text = `Olá, meu nome é ${nome} (${email}). ${mensagem}`;
    setWhatsAppUrl(
      `https://wa.me/${phone}?text=${encodeURIComponent(text)}`,
    );
    setFeedback({
      message: "Mensagem preparada. Abra o WhatsApp para concluir o envio.",
      state: "success",
    });
  }

  return (
    <section className="contato" id="contato" aria-labelledby="contact-title">
      <div className="contact-shell">
        <header className="contact-heading">
          <p className="contact-eyebrow">Atendimento próximo</p>
          <h2 className="contato-titulo" id="contact-title">
            Seu próximo visual começa com uma boa conversa.
          </h2>
          <p className="contact-intro">
            Tire dúvidas sobre os serviços, conheça as opções ou conte o que
            você procura. Vamos ajudar a encontrar o melhor cuidado para você.
          </p>
        </header>

        <div className="contact-layout">
          <aside className="contact-panel">
            <p className="contact-panel-kicker">BARBEARIA SHOP</p>
            <h3>Do primeiro contato ao acabamento, atenção em cada detalhe.</h3>
            <p className="contact-panel-copy">
              Escolha o caminho mais prático para encontrar informações e
              planejar sua visita.
            </p>

            <nav className="contact-quick-links" aria-label="Informações úteis">
              <a href="#servicos">
                <span className="contact-link-index">01</span>
                <span className="contact-link-text">
                  <strong>Serviços e valores</strong>
                  <small>Conheça as opções e durações</small>
                </span>
                <span className="contact-link-arrow" aria-hidden="true">↗</span>
              </a>
              <a href="#localizacao">
                <span className="contact-link-index">02</span>
                <span className="contact-link-text">
                  <strong>Localização</strong>
                  <small>Consulte o mapa da unidade</small>
                </span>
                <span className="contact-link-arrow" aria-hidden="true">↗</span>
              </a>
              <a href="/agendar">
                <span className="contact-link-index">03</span>
                <span className="contact-link-text">
                  <strong>Agendamento online</strong>
                  <small>Confira os horários disponíveis</small>
                </span>
                <span className="contact-link-arrow" aria-hidden="true">↗</span>
              </a>
            </nav>

            <div className="contact-panel-footer">
              <span aria-hidden="true" className="contact-footer-mark">✦</span>
              <p>Um atendimento pensado para você.</p>
            </div>
          </aside>

          <form className="formulario-contato" onSubmit={handleSubmit}>
            <div className="contact-form-heading">
              <p className="contact-eyebrow">Fale com a equipe</p>
              <h3>Como podemos ajudar?</h3>
              <p>Preencha os campos e prepare sua mensagem.</p>
            </div>

            <label className="contact-field" htmlFor="contact-name">
              <span>Seu nome</span>
              <input
                id="contact-name"
                name="nome"
                type="text"
                placeholder="Como podemos chamar você?"
                className="campo-form"
                autoComplete="name"
                minLength={2}
                maxLength={80}
                required
              />
            </label>

            <label className="contact-field" htmlFor="contact-email">
              <span>Seu e-mail</span>
              <input
                id="contact-email"
                name="email"
                type="email"
                placeholder="voce@exemplo.com"
                className="campo-form"
                autoComplete="email"
                maxLength={254}
                required
              />
            </label>

            <label
              className="contact-field contact-field-wide"
              htmlFor="contact-message"
            >
              <span>Sua mensagem</span>
              <textarea
                id="contact-message"
                name="mensagem"
                placeholder="Conte como podemos ajudar..."
                rows={5}
                className="campo-form"
                minLength={10}
                maxLength={1500}
                required
              />
            </label>

            <p className="contact-privacy">
              A mensagem será preparada para envio pelo WhatsApp. O site não
              armazena os dados deste formulário.
            </p>

            <button type="submit" className="botao-form">
              Preparar mensagem <span aria-hidden="true">→</span>
            </button>

            {feedback && (
              <p
                className="contact-feedback"
                data-state={feedback.state}
                role="status"
                aria-live="polite"
              >
                {feedback.message}
              </p>
            )}

            {whatsAppUrl && (
              <a
                className="contact-whatsapp-link"
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir conversa no WhatsApp <span aria-hidden="true">↗</span>
              </a>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
