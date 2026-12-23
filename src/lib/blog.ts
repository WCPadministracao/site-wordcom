import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";

/* Blog WordCom — leitura dos artigos.

   CONTRATO: cada artigo é um arquivo content/blog/<slug>.md com frontmatter
   (ver content/blog/README.md). A Central Editorial publica gravando um
   arquivo nesse formato; quem editar à mão segue o mesmo formato.

   Tudo roda no build (páginas estáticas). Um artigo fora do contrato
   (campo faltando, categoria fora da lista, data inválida) QUEBRA o build
   com uma mensagem que diz o arquivo e o campo: é a trava que impede um
   artigo malformado de ir ao ar pela publicação automática. */

export const CATEGORIAS = [
  "Marketing Digital",
  "Publicidade",
  "IA",
  "SEO",
  "Comunicação",
  "Tecnologia",
  "WordCom",
] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export type ArtigoResumo = {
  slug: string;
  titulo: string;
  resumo: string;
  data: string; // AAAA-MM-DD
  categoria: Categoria;
  capa?: string;
  capaAlt?: string;
  rascunho: boolean;
};

export type Artigo = ArtigoResumo & { html: string; minutosLeitura: number };

const PASTA = path.join(process.cwd(), "content", "blog");
const SLUG_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;

// Em produção os rascunhos não existem; em `next dev` aparecem (com aviso).
const MOSTRAR_RASCUNHOS = process.env.NODE_ENV !== "production";

/** Transforma o nome da categoria no valor do filtro (?categoria=...). */
export function slugCategoria(c: string) {
  return c
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function erro(arquivo: string, msg: string): never {
  throw new Error(`[blog] content/blog/${arquivo}: ${msg}`);
}

/* Frontmatter simples: linhas `chave: valor` entre dois `---`. Não é YAML
   completo de propósito — o contrato só usa texto em uma linha. Aspas em
   volta do valor são aceitas e removidas; `#` depois de espaço é comentário. */
function lerFrontmatter(arquivo: string, bruto: string) {
  const texto = bruto.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const m = texto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) erro(arquivo, "falta o bloco de cabeçalho entre --- e --- no início do arquivo.");
  const campos: Record<string, string> = {};
  for (const linha of m[1].split("\n")) {
    if (!linha.trim() || linha.trim().startsWith("#")) continue;
    const i = linha.indexOf(":");
    if (i < 0) erro(arquivo, `linha do cabeçalho sem "chave: valor": "${linha}".`);
    const chave = linha.slice(0, i).trim();
    let valor = linha.slice(i + 1).replace(/\s+#.*$/, "").trim();
    if (/^(["']).*\1$/.test(valor)) valor = valor.slice(1, -1);
    campos[chave] = valor;
  }
  return { campos, corpo: m[2] };
}

function validar(arquivo: string, campos: Record<string, string>): ArtigoResumo {
  const slug = arquivo.replace(/\.md$/, "");
  if (!SLUG_VALIDO.test(slug)) erro(arquivo, "o nome do arquivo deve ser em minúsculas, sem acento, com hífens (ex.: ia-na-midia.md).");
  for (const c of ["titulo", "resumo", "data", "categoria"]) {
    if (!campos[c]) erro(arquivo, `o campo "${c}" é obrigatório.`);
  }
  if (!DATA_VALIDA.test(campos.data) || Number.isNaN(Date.parse(campos.data))) {
    erro(arquivo, `"data" deve ser AAAA-MM-DD (veio "${campos.data}").`);
  }
  const categoria = CATEGORIAS.find((c) => c === campos.categoria);
  if (!categoria) erro(arquivo, `categoria "${campos.categoria}" não existe. Use uma de: ${CATEGORIAS.join(", ")}.`);
  if (campos.capa && !campos.capa.startsWith("/")) erro(arquivo, `"capa" deve ser um caminho do site começando com / (ex.: /blog/${slug}/capa.webp).`);
  if (campos.capa && !fs.existsSync(path.join(process.cwd(), "public", campos.capa))) {
    erro(arquivo, `a imagem de capa "${campos.capa}" não existe em public/.`);
  }
  if (campos.capa && !campos.capaAlt) erro(arquivo, `com "capa", o campo "capaAlt" (descrição da imagem) é obrigatório.`);
  return {
    slug,
    titulo: campos.titulo,
    resumo: campos.resumo,
    data: campos.data,
    categoria,
    capa: campos.capa || undefined,
    capaAlt: campos.capaAlt || undefined,
    rascunho: campos.rascunho === "true",
  };
}

/* Markdown → HTML. O texto é do próprio repositório e passou por aprovação
   humana, mas mesmo assim: HTML cru vira texto (nunca <script> ou iframe), e
   link/imagem só aceitam http(s), mailto, tel, âncora ou caminho do site. */
const ESCAPE: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPE[c]);
const HREF_SEGURO = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;

const markdown = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escapar(text),
  },
  walkTokens(token) {
    if ((token.type === "link" || token.type === "image") && !HREF_SEGURO.test(token.href)) {
      token.href = "#";
    }
  },
});

// Links externos abrem em nova aba, com rel seguro.
markdown.use({
  renderer: {
    link({ href, title, tokens }) {
      const texto = this.parser.parseInline(tokens);
      const externo = /^https?:\/\//i.test(href);
      const t = title ? ` title="${escapar(title)}"` : "";
      return externo
        ? `<a href="${escapar(href)}"${t} target="_blank" rel="noopener noreferrer">${texto}<span class="soLeitor"> (abre em nova aba)</span></a>`
        : `<a href="${escapar(href)}"${t}>${texto}</a>`;
    },
    image({ href, title, text }) {
      const legenda = title ? `<figcaption>${escapar(title)}</figcaption>` : "";
      return `<figure><img src="${escapar(href)}" alt="${escapar(text)}" loading="lazy" decoding="async" />${legenda}</figure>`;
    },
  },
});

function lerTodos(): Artigo[] {
  if (!fs.existsSync(PASTA)) return [];
  return fs
    .readdirSync(PASTA)
    .filter((f) => f.endsWith(".md") && f.toLowerCase() !== "readme.md")
    .map((arquivo) => {
      const { campos, corpo } = lerFrontmatter(arquivo, fs.readFileSync(path.join(PASTA, arquivo), "utf8"));
      const meta = validar(arquivo, campos);
      const palavras = corpo.split(/\s+/).filter(Boolean).length;
      return {
        ...meta,
        html: markdown.parse(corpo, { async: false }) as string,
        minutosLeitura: Math.max(1, Math.round(palavras / 200)),
      };
    })
    .filter((a) => MOSTRAR_RASCUNHOS || !a.rascunho)
    .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : a.slug.localeCompare(b.slug)));
}

let cache: Artigo[] | null = null;
const todos = () => (process.env.NODE_ENV === "production" ? (cache ??= lerTodos()) : lerTodos());

export function listarArtigos(): ArtigoResumo[] {
  return todos().map((a) => ({
    slug: a.slug,
    titulo: a.titulo,
    resumo: a.resumo,
    data: a.data,
    categoria: a.categoria,
    capa: a.capa,
    capaAlt: a.capaAlt,
    rascunho: a.rascunho,
  }));
}

export function lerArtigo(slug: string): Artigo | undefined {
  return todos().find((a) => a.slug === slug);
}

/** Data por extenso em pt-BR, sem depender do fuso do servidor. */
export function dataPorExtenso(data: string) {
  const [a, m, d] = data.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(a, m - 1, d)),
  );
}
