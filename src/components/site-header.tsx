import Image from "next/image";
import Link from "next/link";

const navigation = [
  ["Início", "#inicio"],
  ["Sobre", "#sobre"],
  ["Serviços", "#servicos"],
  ["Experiência", "#experiencia"],
  ["Localização", "#localizacao"],
  ["Contato", "#contato"],
  ["Agendar", "/agendar"],
  ["Entrar", "/login"],
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/#inicio" className="logo" aria-label="Barbearia Shop, início">
          <Image
            src="/img/logo.png"
            alt=""
            width={390}
            height={525}
            sizes="52px"
            className="logo-img"
          />
          <span className="logo-wordmark">Barbearia Shop</span>
        </Link>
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
