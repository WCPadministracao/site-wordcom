import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FooterWordcom } from "@/components/footer-wordcom";
import { BlogLinha } from "@/components/blog-linha";
import { dataPorExtenso, lerArtigo, listarArtigos, slugCategoria } from "@/lib/blog";
import { SITE } from "@/lib/site";
import s from "../blog.module.css";

/* Página de um artigo do Blog WordCom.

   Topo em bloco preto (voltar, título, meta) e corpo em bloco branco de
   leitura. A capa atravessa a divisa entre os dois blocos: é o único
   momento marcante da página, com uma entrada só (clip-path + opacidade). */

// Só existem os artigos do build: endereço desconhecido é 404, e um
// rascunho nunca é gerado em produção.
export const dynamicParams = false;

export function generateStaticParams() {
  return listarArtigos().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const artigo = lerArtigo(slug);
  if (!artigo) return {};
  return {
    title: `${artigo.titulo} | Blog WordCom`,
    description: artigo.resumo,
    alternates: { canonical: `/blog/${slug}` },
    robots: artigo.rascunho ? { index: false, follow: false } : undefined,
    openGraph: {
      title: artigo.titulo,
      description: artigo.resumo,
      url: `/blog/${slug}`,
      type: "article",
      publishedTime: artigo.data,
      images: artigo.capa ? [{ url: artigo.capa, alt: artigo.capaAlt }] : undefined,
    },
    twitter: {
      title: artigo.titulo,
      description: artigo.resumo,
      images: artigo.capa ? [artigo.capa] : undefined,
    },
  };
}

export default async function ArtigoBlog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artigo = lerArtigo(slug);
  if (!artigo) notFound();

  const outros = listarArtigos().filter((a) => a.slug !== slug).slice(0, 3);
  const dataExtenso = dataPorExtenso(artigo.data);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: artigo.titulo,
    description: artigo.resumo,
    datePublished: artigo.data,
    image: artigo.capa ? `${SITE}${artigo.capa}` : undefined,
    articleSection: artigo.categoria,
    mainEntityOfPage: `${SITE}/blog/${slug}`,
    publisher: { "@type": "Organization", name: "WordCom", url: SITE },
  };

  return (
    <>
      <main id="inicio" tabIndex={-1} className={s.pagina}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

        <div className={`${s.topo} ${s.topoArtigo}`}>
          <div className={s.coluna}>
            <Link href="/blog" className={s.voltar}>
              <ArrowLeft size={18} aria-hidden="true" />
              Blog
            </Link>
            <h1 className={s.tituloArtigo}>{artigo.titulo}</h1>
            <p className={s.meta}>
              <Link href={`/blog?categoria=${slugCategoria(artigo.categoria)}`} className={s.categoria}>
                {artigo.categoria}
              </Link>
              <time dateTime={artigo.data}>{dataExtenso}</time>
              <span>{artigo.minutosLeitura} min de leitura</span>
              {artigo.rascunho && <span className={s.rascunho}>Rascunho</span>}
            </p>
          </div>
        </div>

        {artigo.capa ? (
          <div className={s.capaDivisa}>
            <figure className={s.capa}>
              <Image src={artigo.capa} alt={artigo.capaAlt ?? ""} fill priority sizes="(max-width: 1100px) 100vw, 1040px" />
            </figure>
          </div>
        ) : (
          <div className={s.semCapa} aria-hidden="true" />
        )}

        <div className={s.corpoArtigo}>
          <article className={`${s.coluna} ${s.texto}`} dangerouslySetInnerHTML={{ __html: artigo.html }} />

          {outros.length > 0 && (
            <aside className={s.maisDoBlog} aria-labelledby="mais-do-blog">
              <div className={s.largura}>
                <h2 id="mais-do-blog" className={s.tituloLista}>Mais do blog</h2>
                <div className={s.lista}>
                  {outros.map((a) => (
                    <BlogLinha key={a.slug} artigo={a} dataExtenso={dataPorExtenso(a.data)} />
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>
      <FooterWordcom
        homeHref="/"
        whatsapp="https://wa.me/5511974256616"
        solucoes={["Estratégia & Branding", "Digital & Performance", "Conteúdo & Audiovisual", "Eventos & Experiências", "Imprensa & Reputação", "Mídia ON & OFF"]}
      />
    </>
  );
}
