import { CasesCoverflow } from "@/components/cases-coverflow";
import { FormularioContato } from "@/components/formulario-contato";
import { ContatoFlutuante } from "@/components/contato-flutuante";
import { HeroIdentidade } from "@/components/hero-identidade";
import { MarcasMarquee } from "@/components/marcas-marquee";
import { FooterWordcom } from "@/components/footer-wordcom";
import { EntradaScroll } from "@/components/entrada-scroll";
import { PlataformasCarrossel } from "@/components/plataformas-carrossel";
import FAQs from "@/components/ui/text-reveal-faqs";
import { SolucoesAnel } from "@/components/solucoes-anel";
// TESTE: a versão anterior é QuemSomos (@/components/quem-somos); para voltar, troque aqui e abaixo.
import { QuemSomosRoda } from "@/components/quem-somos-roda";
import { FaqPelucia } from "@/components/faq-pelucia";
import { PERGUNTAS_FAQ, TITULO_FAQ } from "@/lib/faq";
import { BlurText } from "@/components/ui/blur-text";
import { TituloSolucoes } from "@/components/ui/rotating-text";
import { TextoEstrutura } from "@/components/texto-estrutura";

/* Porte fiel do site atual para Next.js.
   O design não muda: as classes e a estrutura são as mesmas, e o CSS é o
   original importado sem edição. O que mudou está sempre comentado e cai em
   uma destas três categorias:
     (a) acessibilidade sem efeito visual
     (b) semântica de HTML sem efeito visual
     (c) comportamento que o site já tinha e aqui é reimplementado

   Mudança estrutural (b): <header> e <footer> saíram de dentro de <main>.
   Um <main> que engloba o cabeçalho e o rodapé desorienta leitor de tela e
   navegação por regiões. Verifiquei antes: nenhuma regra do CSS depende de
   `main`, então não há diferença visual. */

const WHATSAPP =
  "https://wa.me/5511974256616?text=Ol%C3%A1%21%20Conheci%20a%20WordCom%20pelo%20site%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto%20de%20comunica%C3%A7%C3%A3o%20para%20a%20minha%20empresa.";

const servicos = [
  {
    n: "01",
    titulo: "Estratégia & Branding",
    texto:
      "Posicionamento, identidade, campanhas e planejamento de comunicação.",
  },
  {
    n: "02",
    titulo: "Digital & Performance",
    texto: "Mídia, social, conteúdo, sites, dados e otimização contínua.",
  },
  {
    n: "03",
    titulo: "Conteúdo & Audiovisual",
    texto: "Filmes, programas, podcasts, fotografia e narrativas de marca.",
  },
  {
    n: "04",
    titulo: "Eventos & Experiências",
    texto: "Concepção, produção, conteúdo, divulgação e execução completa.",
  },
  {
    n: "05",
    titulo: "Imprensa & Reputação",
    texto: "Relacionamento com a mídia, autoridade e presença institucional.",
  },
  {
    n: "06",
    titulo: "Mídia ON & OFF",
    texto: "TV, rádio, OOH, mídia programática e plataformas digitais.",
  },
];

const setores = [
  {
    nome: "Logística & comércio exterior",
    pergunta: "Como conectar marcas de logística e comércio exterior aos públicos certos?",
    texto:
      "Conectamos conteúdo especializado, assessoria de imprensa e eventos para aproximar empresas de clientes, parceiros e lideranças do setor. Projetos como o ENIP e o Jornal Portuário fazem parte dessa atuação, com pautas ligadas a portos, indústria e infraestrutura.",
  },
  {
    nome: "Indústria & farmacêutico",
    pergunta: "Como comunicar soluções da indústria e do setor farmacêutico com clareza?",
    texto:
      "Traduzimos informações técnicas em mensagens que cada público entende, com branding, conteúdo institucional, audiovisual e relacionamento com a imprensa. A comunicação é construída em conjunto com as equipes responsáveis pelas informações, preservando a precisão e o contexto de cada produto ou solução.",
  },
  {
    nome: "Mercado imobiliário",
    pergunta: "Como transformar o interesse por um imóvel em oportunidades comerciais?",
    texto:
      "Integramos posicionamento, campanhas, mídia digital e materiais de venda para apresentar os diferenciais de cada empreendimento. Do lançamento à entrega, o conteúdo orienta o comprador e apoia o trabalho comercial, com ações ajustadas ao perfil do público e ao momento do projeto.",
  },
  {
    nome: "Educação",
    pergunta: "Como atrair alunos e fortalecer a marca de uma instituição de ensino?",
    texto:
      "Planejamos campanhas de captação e conteúdos que apresentam a proposta pedagógica, os cursos e a experiência de estudar na instituição. A estratégia considera o calendário de matrículas e as dúvidas de estudantes e famílias, conectando presença digital, reputação e relacionamento.",
  },
  {
    nome: "Hotelaria",
    pergunta: "Como valorizar a experiência de um hotel e estimular reservas?",
    texto:
      "Usamos fotografia, audiovisual, conteúdo e mídia para apresentar acomodações, serviços e experiências antes da chegada do hóspede. As campanhas acompanham a sazonalidade e o perfil de quem viaja, destacando os diferenciais da marca e aproximando o interesse da decisão de reserva.",
  },
  {
    nome: "Varejo, e-commerce & vendas digitais",
    pergunta: "Como integrar marca e performance no varejo e no e-commerce?",
    texto:
      "Conectamos campanhas, conteúdo e mídia à jornada de compra, mantendo uma comunicação consistente da descoberta do produto à venda. Acompanhamos os indicadores definidos para cada ação e ajustamos criativos, canais e investimentos para apoiar os objetivos comerciais da operação.",
  },
];


const projetos = [
  {
    n: "01",
    slug: "enip",
    nome: "ENIP",
    texto: "Indústria, logística e infraestrutura em um encontro nacional.",
    largura: 1600,
    altura: 167,
  },
  {
    n: "02",
    slug: "jornal-portuario",
    nome: "Jornal Portuário",
    texto: "Conteúdo e mídia para quem movimenta o Brasil.",
    largura: 1600,
    altura: 230,
  },
  {
    n: "03",
    slug: "empreenda-sim",
    nome: "Empreenda Sim",
    texto: "Eventos, conhecimento e comunidade para empreendedores.",
    largura: 1600,
    altura: 331,
  },
];

const eventos = [
  {
    iso: "2026-09-01",
    dia: "01",
    mes: "SET 2026",
    local: "Campinas · Viracopos",
    nome: "Encontro Nacional Indústria Porto",
    href: "https://encontroindustriaporto.com.br/",
  },
  {
    iso: "2026-11-19",
    dia: "19",
    mes: "NOV 2026",
    local: "São Paulo",
    nome: "Encontro Nacional Indústria Porto",
    href: "https://encontroindustriaporto.com.br/",
  },
  {
    iso: "2026-12-10",
    dia: "10",
    mes: "DEZ 2026",
    local: "Campinas",
    nome: "Empreenda Sim",
    href: "https://empreendasim.com.br/",
  },
];

export default function Home() {
  return (
    <>
      {/* EXPERIMENTO (branch experimento/sem-navbar): o navbar foi removido
          para avaliar o formato de landing page — rolagem contínua, sem barra.

          Saíram com ele: a logo, os 4 links de seção, o botão de WhatsApp do
          topo e o MenuMobile, que era a única navegação em tela pequena.

          O acesso ao WhatsApp NÃO se perde: continua no botão flutuante
          (mais abaixo nesta página) e no rodapé.

          O link "Pular para o conteúdo" do layout também segue funcionando:
          o alvo #inicio mora em hero-identidade.tsx, não aqui. */}

      <main>
        {/* Hero da identidade nova: a frase sobre o roxo e o círculo que se
            abre na logo 3D. Substitui o filme de 240 quadros (HeroSequencia),
            que segue em components/hero-sequencia.tsx para poder voltar.
            O botão flutuante do WhatsApp, mais abaixo, segue cobrindo a ação. */}
        <HeroIdentidade />

        <section className="numbers">
          <EntradaScroll destaque>
            <b>+150</b>
            <span>marcas atendidas</span>
          </EntradaScroll>
          <EntradaScroll destaque delay={0.06}>
            <b>360º</b>
            <span>comunicação integrada</span>
          </EntradaScroll>
          <EntradaScroll destaque delay={0.12}>
            <b>+60M</b>
            <span>visualizações por mês em projetos e canais WordCom</span>
          </EntradaScroll>
          <EntradaScroll destaque delay={0.18}>
            <b>ON + OFF</b>
            <span>em uma única direção</span>
          </EntradaScroll>
        </section>

        <QuemSomosRoda />

        <section className="section light" id="solucoes">
          {/* Título sozinho: saíram o kicker, a primeira linha e o parágrafo de
              apoio. O h2 carrega a seção. */}
          <EntradaScroll destaque className="heading headingSo">
            <TituloSolucoes />
          </EntradaScroll>
          <EntradaScroll destaque className="scrollContent" delay={0.1}>
            <SolucoesAnel servicos={servicos} />
          </EntradaScroll>
        </section>

        <section className="section light sectors" id="setores" aria-labelledby="setores-titulo">
          <BlurText className="setoresTitulo" id="setores-titulo">
            Experiência <span className="tituloDestaque">Setorial</span>
          </BlurText>
          <EntradaScroll destaque className="setoresFaqLayout" delay={0.1}>
            <div className="setoresFaqIntro">
              <p>
                Cada mercado tem sua linguagem, seu público e seus desafios.
                Conectamos esse contexto à estratégia de comunicação da sua marca.
              </p>
              <p className="setoresFaqContact">
                <a href="#contato">Converse com a WordCom.</a>
              </p>
            </div>
            <FAQs setores={setores} />
          </EntradaScroll>
        </section>

        <section className="section dark" id="cases">
          <EntradaScroll destaque className="heading">
            <div>
              <p className="kicker">Experiência aplicada</p>
              <BlurText>
                Cases que mostram
                <br />
                {" "}
                <em className="tituloDestaque">como entregamos</em>
              </BlurText>
            </div>
            <p>
              Cada case apresenta o desafio, as frentes acionadas, a execução e
              os resultados.
            </p>
          </EntradaScroll>
          <EntradaScroll destaque className="scrollContent" delay={0.1}>
            <CasesCoverflow />
          </EntradaScroll>
        </section>

        <section className="section light clients" id="clientes">
          <EntradaScroll destaque className="heading">
            <div>
              <p className="kicker">Confiança construída</p>
              <BlurText>
                Marcas que já escolheram a <em className="tituloDestaque">WordCom</em>
              </BlurText>
            </div>
          </EntradaScroll>
          <EntradaScroll destaque className="scrollContent" delay={0.1}>
            <MarcasMarquee />
          </EntradaScroll>
        </section>

        <section className="section about" id="estrutura">
          <EntradaScroll destaque>
            <p className="kicker">Estrutura WordCom</p>
            <BlurText>
              Ideias ganham força quando existe <em className="tituloDestaque">capacidade de execução</em>
            </BlurText>
          </EntradaScroll>
          <TextoEstrutura />
        </section>

        {/* Plataformas próprias em carrossel de cards (Apple Card Carousel),
            por decisão do dono. Sai a pilha de imagens com rolagem
            (ImagesScrollingAnimation) e, com ela, a classe .projects, que
            ligava o layout da pilha em projetos-linhas.css. O id fica: o
            navbar e o rodapé apontam para #projetos. */}
        <section className="section plataformas" id="projetos">
          <EntradaScroll destaque className="heading">
            <div>
              <BlurText>
                Plataformas Próprias <span className="tituloDestaque">Wordcom</span>
              </BlurText>
            </div>
          </EntradaScroll>
          <EntradaScroll destaque className="scrollContent" delay={0.1}>
            <PlataformasCarrossel />
          </EntradaScroll>
        </section>

        <section className="section light agenda" id="agenda">
          <EntradaScroll destaque>
            <p className="kicker">Próximos encontros</p>
            <BlurText>
              Acompanhe nosso
              <br />
              {" "}
              <em className="tituloDestaque">calendário de eventos</em>
            </BlurText>
            <p>
              Experiências que colocam pessoas, empresas e temas relevantes no
              mesmo ambiente.
            </p>
            <a
              href="#contato"
              className="under darkUnder"
              aria-label="Receba novidades da agenda"
            >
              Receba novidades da agenda ↗
            </a>
          </EntradaScroll>
          <div className="events">
            {eventos.map((e, index) => (
              <EntradaScroll destaque as="article" key={e.iso + e.local} delay={index * 0.06}>
                {/* (b) datetime legível por máquina: buscadores e leitores
                    passam a entender a data. Sem efeito visual. */}
                <time dateTime={e.iso}>
                  <b>{e.dia}</b>
                  <span>{e.mes}</span>
                </time>
                <div>
                  <p>{e.local}</p>
                  <h3>{e.nome}</h3>
                </div>
                <a
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver o ${e.nome} de ${e.mes} (abre em nova aba)`}
                >
                  ↗
                </a>
              </EntradaScroll>
            ))}
          </div>
        </section>

        {/* FAQ: o mascote e o fundo de pelúcia vêm do Plush Desk FAQ
            (faq-pelucia.tsx); perguntas em src/lib/faq.ts */}
        <section className="faq" id="faq" aria-labelledby="faq-titulo">
          <FaqPelucia titulo={TITULO_FAQ} itens={PERGUNTAS_FAQ} />
        </section>

        <section className="contact" id="contato">
          <div className="glow contactGlow" aria-hidden />
          <p className="kicker">Próximo projeto</p>
          <BlurText>
            Qual será a próxima
            <br />
            {" "}
            <em className="tituloDestaque">palavra da sua marca?</em>
          </BlurText>
          <EntradaScroll destaque as="p" delay={0.08}>
            Conte o que sua empresa precisa comunicar. Nosso time entra em
            contato para entender o desafio e construir o próximo movimento.
          </EntradaScroll>
          <EntradaScroll destaque className="scrollContent" delay={0.12}>
            <FormularioContato />
          </EntradaScroll>
        </section>
      </main>

      {/* WhatsApp e formulário juntos atrás do polvo (pedido do dono); o
          botão verde solto que ficava aqui saiu */}
      <ContatoFlutuante whatsapp={WHATSAPP} />

      <FooterWordcom whatsapp={WHATSAPP} solucoes={servicos.map((servico) => servico.titulo)} />
    </>
  );
}
