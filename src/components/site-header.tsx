import Image from "next/image";

const navigation = [
  ["Início", "#inicio"],
  ["Sobre", "#sobre"],
  ["Serviços", "#servicos"],
  ["Galeria", "#galeria"],
  ["Unidades", "#localizacao"],
  ["Contato", "#contato"],
  ["Agendar", "/agendar"],
  ["Entrar", "/login"],
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#inicio" className="logo" aria-label="Barbearia Shop, início">
          <Image
            src="/img/logo.png"
            alt=""
            width={390}
            height={525}
            sizes="52px"
            className="logo-img"
          />
          <span className="logo-wordmark">Barbearia Shop</span>
        </a>
        <nav className="navbar" aria-label="Navegação principal">
          {navigation.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className={href === "/agendar" ? "nav-booking-link" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
