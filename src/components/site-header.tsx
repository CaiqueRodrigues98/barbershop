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

export function SiteHeader({ demoMode = false }: { demoMode?: boolean }) {
  const links = demoMode
    ? navigation.filter(([, href]) => href !== "/agendar" && href !== "/login")
    : navigation;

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
          {links.map(([label, href]) => (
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
