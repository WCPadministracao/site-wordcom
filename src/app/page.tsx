import { CasesCoverflow } from "@/components/cases-coverflow";
import { FormularioContato } from "@/components/formulario-contato";
import { HeroIdentidade } from "@/components/hero-identidade";
import { MarcasMarquee } from "@/components/marcas-marquee";
import { FooterWordcom } from "@/components/footer-wordcom";
import { EntradaScroll } from "@/components/entrada-scroll";
import { ImagesScrollingAnimation } from "@/components/ui/images-scrolling-animation";
import FAQs from "@/components/ui/text-reveal-faqs";
import { SolucoesAnel } from "@/components/solucoes-anel";
import { QuemSomos } from "@/components/quem-somos";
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

const clientes = [
  { nome: "Piacentini do Brasil", arquivo: "12_58_21", largura: 1774, altura: 887 },
  { nome: "Record TV Litoral e Vale", arquivo: "12_59_21", largura: 1363, altura: 1154 },
  { nome: "T-Grão Cargo", arquivo: "12_59_31", largura: 1632, altura: 964 },
  { nome: "Viston", arquivo: "12_59_39", largura: 1660, altura: 948 },
  { nome: "Wordcom Brasil", arquivo: "12_59_52", largura: 1559, altura: 1009 },
  { nome: "Politicar Podcast", arquivo: "13_00_01", largura: 1584, altura: 993 },
  { nome: "Mattei Franco Advocacia Ambiental", arquivo: "13_00_12", largura: 1893, altura: 831 },
  { nome: "Mitsui Chemicals", arquivo: "13_00_25", largura: 1426, altura: 1103 },
  { nome: "Vidromar", arquivo: "13_00_35", largura: 1305, altura: 1205 },
  { nome: "Unoeste", arquivo: "13_00_51", largura: 1782, altura: 883 },
  { nome: "ArenaTech", arquivo: "13_01_00", largura: 1744, altura: 902 },
  { nome: "Staging em Ação", arquivo: "13_01_29", largura: 1656, altura: 950 },
  { nome: "Porto & Baixada", arquivo: "13_01_45", largura: 1536, altura: 1024 },
  { nome: "JP", arquivo: "13_01_59", largura: 1587, altura: 991 },
  { nome: "Fórum Brasileiro de Turismo Histórico-Cultural", arquivo: "13_02_10", largura: 1653, altura: 952 },
  { nome: "Empresas & Mercado", arquivo: "13_02_24", largura: 1630, altura: 965 },
  { nome: "Coruja Consultoria", arquivo: "13_02_32", largura: 1711, altura: 919 },
  { nome: "Contra o Tempo", arquivo: "13_02_40", largura: 1717, altura: 916 },
  { nome: "Complexo Empresarial Andaraguá", arquivo: "13_02_51", largura: 1443, altura: 1090 },
  { nome: "André Ursini", arquivo: "13_03_01", largura: 1594, altura: 986 },
  { nome: "Se7e", arquivo: "13_03_09", largura: 1820, altura: 864 },
  { nome: "Torneio Beach Tennis Wordcom Praia Grande", arquivo: "13_03_19", largura: 1455, altura: 1081 },
  { nome: "Donna G Beach Bar", arquivo: "13_03_28", largura: 1556, altura: 1011 },
  { nome: "Emblema Solar de Bússola Azul e Laranja", arquivo: "Emblema Solar de Bússola Azul e Laranja.png", largura: 1254, altura: 1254 },
  { nome: "Empreenda Sim", arquivo: "Logo Empreenda Sim.png", largura: 1803, altura: 872 },
  { nome: "Jornal Portuário", arquivo: "jornal portuário vertical azul.png", largura: 4408, altura: 1512 },
  { nome: "Liceu São Paulo", arquivo: "13_03_49", largura: 1254, altura: 1254 },
  { nome: "Logline", arquivo: "13_03_58", largura: 2043, altura: 770 },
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

        <QuemSomos />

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
            <MarcasMarquee marcas={clientes.map(({ arquivo, ...marca }) => ({
              ...marca,
              imagem: `/confiança/${arquivo.endsWith(".png") ? arquivo : `Imagem do ChatGPT 7 de out. de 2026, ${arquivo}.png`}`,
            }))} />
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

        <section className="section projects" id="projetos">
          <EntradaScroll destaque className="heading headingProjetos">
            <div>
              <BlurText>
                Plataformas Próprias <span className="tituloDestaque">Wordcom</span>
              </BlurText>
            </div>
          </EntradaScroll>
          <EntradaScroll destaque className="scrollContent" delay={0.2} deslocamento={0}>
            <ImagesScrollingAnimation />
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

      <a
        href={WHATSAPP}
        target="_blank"
        rel="noreferrer"
        className="whatsappFloat"
        aria-label="Falar com a WordCom pelo WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.075-.792.372-.273.297-1.04 1.016-1.04 2.479s1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.981.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 7.021 2.91 9.825 9.825 0 0 1 2.9 7.024c-.002 5.45-4.437 9.884-9.884 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.304-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
        </svg>
      </a>

      <FooterWordcom whatsapp={WHATSAPP} solucoes={servicos.map((servico) => servico.titulo)} />
    </>
  );
}
