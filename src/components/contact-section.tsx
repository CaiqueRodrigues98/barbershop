"use client";

import type { FormEvent } from "react";

export function ContactSection() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = formData.get("nome");
    const email = formData.get("email");
    const message = formData.get("mensagem");
    const text = `Olá! Meu nome é ${name} (${email}). ${message}`;
    const url = `https://whatsa.me/5511999999999/?t=${encodeURIComponent(text)}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="contato" id="contato">
      <h2 className="contato-titulo">Entre em Contato</h2>
      <form className="formulario-contato" onSubmit={handleSubmit}>
        <div className="grupo-form">
          <input
            name="nome"
            placeholder="Nome"
            className="campo-form"
            aria-label="Nome"
            autoComplete="name"
            required
          />
        </div>
        <div className="grupo-form">
          <input
            name="email"
            type="email"
            placeholder="E-mail"
            className="campo-form"
            aria-label="E-mail"
            autoComplete="email"
            required
          />
        </div>
        <div className="grupo-form">
          <textarea
            name="mensagem"
            placeholder="Digite sua mensagem"
            rows={6}
            className="campo-form"
            aria-label="Mensagem"
            required
          />
        </div>
        <button type="submit" className="botao-form">
          Enviar
        </button>
      </form>
    </section>
  );
}
