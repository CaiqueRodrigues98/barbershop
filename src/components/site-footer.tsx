import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="footer">
      <Link href="/#inicio" className="footer-brand">Barbearia Shop</Link>
      <p>Cuidado pessoal, estilo e praticidade em cada visita.</p>
      <nav className="footer-links" aria-label="Links do rodapé">
        <Link href="/#servicos">Serviços</Link>
        <Link href="/#experiencia">Experiência</Link>
        <Link href="/#contato">Contato</Link>
        <Link href="/agendar">Agendar</Link>
        <Link href="/login">Entrar</Link>
      </nav>
      <small>Valores, imagens e localização desta prévia são demonstrativos.</small>
    </footer>
  );
}
