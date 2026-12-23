"use client";

import { useSyncExternalStore } from "react";
import type { ArtigoResumo } from "@/lib/blog";
import { BlogLinha } from "@/components/blog-linha";
import s from "@/app/blog/blog.module.css";

type Item = { artigo: ArtigoResumo; dataExtenso: string; categoriaSlug: string };

// A categoria ativa mora na URL; trocar dispara este evento (e o voltar do
// navegador, popstate) para o componente reler.
const EVENTO = "blog:categoria";
function assinar(cb: () => void) {
  addEventListener(EVENTO, cb);
  addEventListener("popstate", cb);
  return () => {
    removeEventListener(EVENTO, cb);
    removeEventListener("popstate", cb);
  };
}
const lerCategoria = () => new URLSearchParams(location.search).get("categoria");

/* Filtro por categoria da listagem do blog.

   A página é estática: a lista inteira já vem renderizada e este componente
   só esconde o que não é da categoria. A escolha fica na URL
   (?categoria=ia) para dar para compartilhar o link já filtrado; ela é lida
   direto de location (sem useSearchParams, que tiraria a página do HTML
   estático); no servidor vale "Todos". Só aparecem as categorias que têm artigo.

   Em "Todos", o artigo em destaque no topo não se repete na lista. */
export function BlogFiltro({ itens, destaqueSlug, nomesCategorias }: { itens: Item[]; destaqueSlug?: string; nomesCategorias: Record<string, string> }) {
  const ativa = useSyncExternalStore(assinar, lerCategoria, () => null);

  const escolher = (c: string | null) => {
    const url = new URL(location.href);
    if (c) url.searchParams.set("categoria", c);
    else url.searchParams.delete("categoria");
    history.replaceState(history.state, "", url);
    dispatchEvent(new Event(EVENTO));
  };

  const categorias = Array.from(new Map(itens.map((i) => [i.categoriaSlug, i.artigo.categoria])));
  const nomeAtiva = (ativa && nomesCategorias[ativa]) ?? ativa;
  const visiveis = ativa
    ? itens.filter((i) => i.categoriaSlug === ativa)
    : itens.filter((i) => i.artigo.slug !== destaqueSlug);

  return (
    <div className={s.listagem}>
      {categorias.length > 1 && (
        <div className={s.filtro} role="group" aria-label="Filtrar por categoria">
          <button type="button" className={s.pilula} aria-pressed={ativa === null} onClick={() => escolher(null)}>
            Todos
          </button>
          {categorias.map(([slug, nome]) => (
            <button key={slug} type="button" className={s.pilula} aria-pressed={ativa === slug} onClick={() => escolher(slug)}>
              {nome}
            </button>
          ))}
        </div>
      )}

      {visiveis.length > 0 ? (
        <div className={s.lista} aria-live="polite">
          {visiveis.map((i) => (
            <BlogLinha key={i.artigo.slug} artigo={i.artigo} dataExtenso={i.dataExtenso} />
          ))}
        </div>
      ) : ativa ? (
        <div className={s.vazio} aria-live="polite">
          <p>Nenhum artigo em {nomeAtiva} ainda.</p>
          <button type="button" className={s.pilula} onClick={() => escolher(null)}>
            Ver todos os artigos
          </button>
        </div>
      ) : (
        <p className={s.vazioDiscreto}>As próximas notícias aparecem aqui, toda semana.</p>
      )}
    </div>
  );
}
