import { RodapeRasgado } from "@/components/rodape-rasgado";

type FooterWordcomProps = {
  whatsapp: string;
  solucoes: string[];
  homeHref?: string;
};

const navegacao = [
  { nome: "Experiência setorial", href: "#setores" },
  { nome: "Cases", href: "#cases" },
  { nome: "Nossas marcas", href: "#clientes" },
  { nome: "Projetos", href: "#projetos" },
  { nome: "Agenda", href: "#agenda" },
  { nome: "Blog", href: "/blog" },
];

const documentos: { nome: string; icone: "escudo" | "arquivo" }[] = [
  { nome: "Código e Ética", icone: "escudo" },
  { nome: "Procedimentos de Compliance", icone: "arquivo" },
  { nome: "Manual da Política de Segurança da Informação", icone: "escudo" },
  { nome: "Programa de Integridade Corporativa", icone: "arquivo" },
  { nome: "Normativo Interno — Agentes Públicos", icone: "escudo" },
];

// The official loader uses document.write. A separate document lets it run
// during HTML parsing without interfering with React's page rendering.
const documentoSeloDuns = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <style>html, body { margin: 0; padding: 0; } iframe { display: block; border: 0; }</style>
  </head>
  <body>
    <script src="https://dunsregistered.dnb.com" type="text/javascript"></script>
  </body>
</html>`;

/* O footer da WordCom é o pôster rasgado (rodape-rasgado.tsx) em todas as
   telas, por decisão do dono: primeiro só no desktop, depois também no
   celular. O footer de antes saiu; tudo o que ele tinha está no novo. */
export function FooterWordcom({ whatsapp, solucoes, homeHref = "" }: FooterWordcomProps) {
  return (
    <RodapeRasgado
      whatsapp={whatsapp}
      solucoes={solucoes}
      homeHref={homeHref}
      navegacao={navegacao}
      documentos={documentos}
      seloDuns={documentoSeloDuns}
    />
  );
}
