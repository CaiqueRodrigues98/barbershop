import {
  AboutSection,
  ExperienceSection,
  HeroSection,
  LocationSection,
  ServicesSection,
} from "@/components/home-sections";
import { ContactSection } from "@/components/contact-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { serviceCatalog } from "@/lib/service-catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const demoMode = process.env.VERCEL === "1";
  const activeServices = demoMode
    ? serviceCatalog
    : await (
        await import("@/lib/prisma")
      ).prisma.service.findMany({
        where: { ativo: true },
        orderBy: { nome: "asc" },
        select: {
          id: true,
          nome: true,
          descricao: true,
          preco: true,
          duracaoMinutos: true,
        },
      });

  const serviceImages: Record<string, { src: string; alt: string }> = {
    "corte masculino": {
      src: "/img/corte.jpg",
      alt: "Barbeiro corta o cabelo de um cliente com máquina",
    },
    barba: {
      src: "/img/servicos/barba.jpg",
      alt: "Barbeiro apara a barba de um cliente",
    },
    "hidratação capilar": {
      src: "/img/servicos/hidratacao.jpg",
      alt: "Profissional aplica produto e penteia o cabelo durante um tratamento",
    },
    "combo corte e barba": {
      src: "/img/cliente2.png",
      alt: "Resultado de corte de cabelo e barba alinhados",
    },
    "corte na máquina": {
      src: "/img/servicos/corte-maquina.jpg",
      alt: "Barbeiro faz o acabamento do corte com máquina",
    },
    "acabamento e pezinho": {
      src: "/img/Cliente3.png",
      alt: "Corte com degradê e contornos definidos",
    },
    "design de sobrancelha": {
      src: "/img/Cliente1.png",
      alt: "Referência de visual masculino com sobrancelhas naturais",
    },
    barboterapia: {
      src: "/img/servicos/barboterapia.jpg",
      alt: "Cliente recebe cuidado facial com toalha quente na barbearia",
    },
    "camuflagem de fios": {
      src: "/img/servicos/camuflagem.jpg",
      alt: "Homem com fios grisalhos no cabelo e na barba",
    },
    "alisamento capilar": {
      src: "/img/servicos/alisamento.jpg",
      alt: "Barbeiro seca e alinha o cabelo de um cliente",
    },
  };
  const services = activeServices.map((service) => ({
    id: service.id,
    name: service.nome,
    image:
      serviceImages[service.nome.trim().toLocaleLowerCase("pt-BR")] ?? {
        src: "/img/corte.jpg",
        alt: service.nome,
      },
    price: new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(Number(service.preco)),
    description: service.descricao ?? "",
    duration: service.duracaoMinutos,
  })).map((service) => ({
    ...service,
    imageAlt: service.image.alt,
    image: service.image.src,
  }));

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen">
        <HeroSection demoMode={demoMode} />
        <AboutSection />
        <ServicesSection services={services} demoMode={demoMode} />
        <ExperienceSection demoMode={demoMode} />
        <LocationSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
