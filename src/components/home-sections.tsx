import Image from "next/image";
import Link from "next/link";

type ServiceCardItem = {
  id: string;
  name: string;
  image: string;
  imageAlt: string;
  price: string;
  description: string;
  duration: number;
};

export function HeroSection({ demoMode = false }: { demoMode?: boolean }) {
  return (
    <section className="home-container" id="inicio">
      <div className="section-inner hero-inner">
        <div className="hero-content-layout">
          <div className="content">
            <p className="hero-eyebrow">Barbearia Shop · Cabelo · Barba · Cuidado</p>
            <h1>
              Seu estilo,
              <br />
              <span>em boas mãos.</span>
            </h1>
            <p>
              {demoMode
                ? "Explore uma prévia da experiência digital e conheça os serviços de demonstração."
                : "Corte, barba e cuidado pessoal em uma experiência feita para sua rotina. Escolha um serviço e confira as opções antes de agendar."}
            </p>
            <div className="hero-actions">
              <Link href="/agendar" className="btn">
                {demoMode ? "Conhecer o agendamento" : "Agendar horário"}{" "}
                <span aria-hidden="true">→</span>
              </Link>
              <a href="#servicos" className="hero-secondary-link">
                Explorar serviços
              </a>
            </div>
            <ul className="hero-highlights" aria-label="Vantagens">
              {demoMode ? (
                <>
                  <li>Catálogo visual de demonstração</li>
                  <li>Valores e durações ilustrativos</li>
                  <li>Agendamento demonstrativo</li>
                </>
              ) : (
                <>
                  <li>Serviços com valores e duração</li>
                  <li>Horários consultados online</li>
                  <li>Mais praticidade para sua visita</li>
                </>
              )}
            </ul>
          </div>

          <aside className="hero-spotlight" aria-label="Planeje sua visita">
            <span className="hero-spotlight-mark" aria-hidden="true">BS</span>
            <p className="hero-spotlight-kicker">Seu próximo cuidado</p>
            <h2>Começa com a escolha certa.</h2>
            <p className="hero-spotlight-copy">
              Compare os serviços, veja os valores e encontre o que combina com você.
            </p>
            <a href="#servicos">
              Conhecer os serviços <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
export function AboutSection() {
  return (
    <section className="sobre section-inner" id="sobre">
      <p className="section-eyebrow">A experiência</p>
      <h2 className="title">
        Mais do que um <span>corte</span>
      </h2>
      <p className="section-lead">
        Um momento para cuidar do visual com atenção, clareza e praticidade.
      </p>
      <div className="about-row">
        <div className="about-image-wrap">
          <Image
            src="/img/sobre.jpg"
            alt="Interior da barbearia"
            width={4000}
            height={4000}
            sizes="(max-width: 768px) 100vw, 500px"
            className="img-sobre"
          />
        </div>
        <div className="about-copy">
          <p>
            Acreditamos que cuidar do visual também é reservar um tempo para você. Por isso,
            reunimos serviços de cabelo, barba e cuidado pessoal em uma experiência simples de
            explorar.
          </p>
          <p>
            Aqui você encontra as informações de cada serviço, compara valores e duração e segue
            para o agendamento com mais clareza.
          </p>
          <ul className="about-values">
            <li>Opções para cabelo e barba</li>
            <li>Valores e duração à vista</li>
            <li>Agendamento em poucos passos</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ServicesSection({
  services,
  demoMode = false,
}: {
  services: ServiceCardItem[];
  demoMode?: boolean;
}) {
  return (
    <section className="servicos section-inner" id="servicos">
      <p className="section-eyebrow">Encontre o seu</p>
      <h2 className="title">
        Nossos <span>Serviços</span>
      </h2>
      <p className="section-lead">
        Do corte aos cuidados com a barba, encontre a opção que combina com seu estilo e sua rotina.
      </p>
      <p className="service-prices-note">
        {demoMode
          ? "Prévia visual: estes serviços são exemplos. Para testar cadastro e agendamentos, execute a versão local com SQLite."
          : "Serviços, preços e durações são exemplos de demonstração. Personalize o catálogo para cada barbearia antes de publicar."}
      </p>
      <div className="box-container">
        {services.length === 0 && (
          <p className="service-empty">Nenhum serviço disponível no momento.</p>
        )}
        {services.map((service) => (
          <article className="service-card" key={service.id}>
            <Image
              src={service.image}
              alt={service.imageAlt}
              width={3563}
              height={3135}
              sizes="(max-width: 768px) 100vw, 300px"
              className="img-servicos"
            />
            <h3>{service.name}</h3>
            <p>{service.description}</p>
            <div className="service-meta">
              <p className="price">{service.price}</p>
              <p className="service-duration">{service.duration} min</p>
            </div>
            <Link
              className="service-booking-link"
              href={`/agendar?serviceId=${encodeURIComponent(service.id)}`}
            >
              {demoMode ? "Ver prévia do agendamento" : "Agendar este serviço"}{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ExperienceSection({ demoMode = false }: { demoMode?: boolean }) {
  return (
    <section className="galeria section-inner" id="experiencia">
      <p className="section-eyebrow">Uma visita sem complicação</p>
      <h2 className="title">
        Seu cuidado, <span>do seu jeito</span>
      </h2>
      <p className="section-lead">
        Planeje seu próximo atendimento com informações claras em cada etapa.
      </p>
      <div className="experience-grid">
        {[
          {
            number: "01",
            title: "Escolha seu serviço",
            description: "Compare as opções, os valores e o tempo estimado de cada cuidado.",
          },
          {
            number: "02",
            title: "Encontre seu horário",
            description: demoMode
              ? "Veja como seleção de horário e confirmação aparecem na prévia."
              : "Consulte as opções disponíveis e escolha o melhor momento para você.",
          },
          {
            number: "03",
            title: "Venha no seu tempo",
            description: "Tenha os detalhes do atendimento organizados antes da sua visita.",
          },
        ].map((step) => (
          <article className="experience-card" key={step.number}>
            <span className="experience-number">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
      <Link href="/agendar" className="experience-cta">
        {demoMode ? "Ver prévia do agendamento" : "Explorar agendamento"}{" "}
        <span aria-hidden="true">→</span>
      </Link>
      {demoMode && (
        <p className="experience-demo-note">
          Prévia visual: não consulta horários nem cria reservas.
        </p>
      )}
    </section>
  );
}

export function LocationSection() {
  return (
    <section className="localizacao section-inner" id="localizacao">
      <p className="section-eyebrow">Estamos por perto</p>
      <h2 className="title">
        Encontre sua <span>unidade</span>
      </h2>
      <p className="section-lead">
        Localização exibida para demonstração. Atualize o mapa com o endereço correto da barbearia antes de publicar.
      </p>
      <iframe
        title="Mapa ilustrativo da localização da barbearia"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.9355987477043!2d-46.64579522627816!3d-23.570756361934333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce59bd7dd3f269%3A0x72273dff36e63560!2sShopping%20P%C3%A1tio%20Paulista!5e0!3m2!1spt-BR!2sbr!4v1746405018701!5m2!1spt-BR!2sbr"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </section>
  );
}

