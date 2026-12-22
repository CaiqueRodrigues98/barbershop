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

const clientBenefits = [
  {
    image: "/img/Cliente1.png",
    alt: "Cliente em uma barbearia",
    title: "Atendimento atencioso",
    description: "Um momento para entender o seu estilo e cuidar de cada detalhe.",
  },
  {
    image: "/img/cliente2.png",
    alt: "Cliente com visual masculino",
    title: "Escolhas com clareza",
    description: "Consulte os serviços, valores e duração antes de fazer sua reserva.",
  },
  {
    image: "/img/Cliente3.png",
    alt: "Cliente após um atendimento",
    title: "Mais praticidade",
    description: "Encontre um horário disponível e organize sua visita online.",
  },
];

export function HeroSection({ demoMode = false }: { demoMode?: boolean }) {
  return (
    <section className="home-container" id="inicio">
      <div className="section-inner hero-inner">
        <div className="content">
          <p className="hero-eyebrow">Barbearia Shop · Estilo e cuidado</p>
          <h1>
            Seu estilo,
            <br />
            <span>no seu tempo.</span>
          </h1>
          <p>
            {demoMode
              ? "Conheça uma prévia da experiência digital da Barbearia Shop e explore os serviços de demonstração."
              : "Um espaço para cuidar do visual com atenção aos detalhes. Escolha seu serviço e agende online no horário que funciona para você."}
          </p>
          <div className="hero-actions">
            <Link href={demoMode ? "#servicos" : "/agendar"} className="btn">
              {demoMode ? "Ver serviços" : "Agendar horário"}{" "}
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
                <li>Agendamentos disponíveis na versão local</li>
              </>
            ) : (
              <>
                <li>Horários disponíveis em tempo real</li>
                <li>Solicitação de agendamento online</li>
                <li>Mais praticidade no seu dia</li>
              </>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
export function AboutSection() {
  return (
    <section className="sobre section-inner" id="sobre">
      <h2 className="title">
        Sobre <span>Nós</span>
      </h2>
      <p className="section-lead">
        Cuidado pessoal, bom atendimento e praticidade em cada etapa da sua visita.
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
            Na Barbearia Shop, acreditamos que cuidar do visual também é reservar um tempo para
            você. Nosso atendimento começa entendendo o que procura para encontrar o serviço que
            combina com seu estilo e sua rotina.
          </p>
          <p>
            Conheça as opções, confira valores e duração e escolha seu horário online. Uma
            experiência simples e bem cuidada, do agendamento à finalização.
          </p>
          <ul className="about-values">
            <li>Atendimento com atenção</li>
            <li>Serviços e valores transparentes</li>
            <li>Agendamento online prático</li>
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
      <h2 className="title">
        Nossos <span>Serviços</span>
      </h2>
      <p className="section-lead">
        Encontre o cuidado ideal para o seu visual. Consulte os valores e o tempo estimado de cada
        serviço antes de agendar.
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
          <article className="service-card" key={service.name}>
            <Image
              src={service.image}
              alt={service.imageAlt}
              width={3563}
              height={3135}
              sizes="(max-width: 768px) 100vw, 300px"
              className="img-servicos"
            />
            <h3>{service.name}</h3>
            <p className="price">{service.price}</p>
            <p>{service.description}</p>
            <p className="service-duration">Duração estimada: {service.duration} min</p>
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

export function GallerySection() {
  return (
    <section className="galeria section-inner" id="galeria">
      <h2 className="title">
        A experiência dos <span>clientes</span>
      </h2>
      <p className="section-lead">
        Mais do que renovar o visual: um atendimento pensado para tornar sua visita simples,
        confortável e do seu jeito.
      </p>
      <div className="box-container">
        {clientBenefits.map((benefit) => (
          <article className="testimonial-card" key={benefit.title}>
            <Image
              src={benefit.image}
              alt={benefit.alt}
              width={309}
              height={315}
              sizes="200px"
              className="img-cliente"
            />
            <h3>{benefit.title}</h3>
            <p>{benefit.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function LocationSection() {
  return (
    <section className="localizacao section-inner" id="localizacao">
      <h2 className="title">
        Nossas <span>Unidades</span>
      </h2>
      <iframe
        title="Localização no Shopping Pátio Paulista"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.9355987477043!2d-46.64579522627816!3d-23.570756361934333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce59bd7dd3f269%3A0x72273dff36e63560!2sShopping%20P%C3%A1tio%20Paulista!5e0!3m2!1spt-BR!2sbr!4v1746405018701!5m2!1spt-BR!2sbr"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </section>
  );
}

