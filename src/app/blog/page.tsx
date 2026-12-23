import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FooterWordcom } from "@/components/footer-wordcom";
import { BlogFiltro } from "@/components/blog-filtro";
import { CATEGORIAS, dataPorExtenso, listarArtigos, slugCategoria } from "@/lib/blog";
import s from "./blog.module.css";

export const metadata: Metadata = {
  title: "Blog WordCom",
  description: "Notícias da WordCom e o que está mudando em marketing digital, publicidade, IA, SEO, comunicação e tecnologia.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog WordCom",
    description: "Notícias da WordCom e o que está mudando em marketing digital, publicidade, IA, SEO, comunicação e tecnologia.",
    url: "/blog",
    type: "website",
  },
  twitter: {
    title: "Blog WordCom",
    description: "Notícias da WordCom e o que está mudando em marketing digital, publicidade, IA, SEO, comunicação e tecnologia.",
  },
};

/* Listagem do Blog WordCom.

   Mesmo ritmo de blocos da home: o topo é bloco preto com o título e o
   artigo mais recente em destaque; a lista é bloco branco, em linhas de
   leitura (não grade de cards), com o filtro de categoria. */
export default function Blog() {
  const artigos = listarArtigos();
  const [destaque] = artigos;
  const itens = artigos.map((artigo) => ({
    artigo,
    dataExtenso: dataPorExtenso(artigo.data),
    categoriaSlug: slugCategoria(artigo.categoria),
  }));

  return (
    <>
      <main id="inicio" tabIndex={-1} className={s.pagina}>
        <div className={s.topo}>
          <div className={s.largura}>
            <h1 className={s.tituloBlog}>
              Blog <span className={s.marca}>WordCom</span>
            </h1>

            {destaque ? (
              <article className={s.destaque}>
                {destaque.capa && (
                  <div className={s.destaqueCapa}>
                    <Image src={destaque.capa} alt={destaque.capaAlt ?? ""} fill priority sizes="(max-width: 900px) 100vw, 640px" />
                  </div>
                )}
                <div className={s.destaqueTexto}>
                  <p className={s.meta}>
                    <span className={s.categoria}>{destaque.categoria}</span>
                    <time dateTime={destaque.data}>{dataPorExtenso(destaque.data)}</time>
                    {destaque.rascunho && <span className={s.rascunho}>Rascunho</span>}
                  </p>
                  <h2 className={s.destaqueTitulo}>
                    <Link href={`/blog/${destaque.slug}`} className={s.linhaLink}>
                      {destaque.titulo}
                    </Link>
                  </h2>
                  <p className={s.destaqueResumo}>{destaque.resumo}</p>
                </div>
              </article>
            ) : (
              <div className={s.vazioTopo}>
                <p>Ainda não há artigos publicados. A primeira notícia sai em breve.</p>
                <Link href="/" className={s.linkClaro}>Voltar para o site</Link>
              </div>
            )}
          </div>
        </div>

        {destaque && (
          <div className={s.corpo}>
            <div className={s.largura}>
              <h2 className={s.tituloLista}>Todos os artigos</h2>
              <BlogFiltro
                itens={itens}
                destaqueSlug={destaque.slug}
                nomesCategorias={Object.fromEntries(CATEGORIAS.map((c) => [slugCategoria(c), c]))}
              />
            </div>
          </div>
        )}
      </main>
      <FooterWordcom
        homeHref="/"
        whatsapp="https://wa.me/5511974256616"
        solucoes={["Estratégia & Branding", "Digital & Performance", "Conteúdo & Audiovisual", "Eventos & Experiências", "Imprensa & Reputação", "Mídia ON & OFF"]}
      />
    </>
  );
}
