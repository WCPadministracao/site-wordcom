import Image from "next/image";
import Link from "next/link";
import type { ArtigoResumo } from "@/lib/blog";
import s from "@/app/blog/blog.module.css";

/* Uma linha da lista de leitura do blog: data, título, resumo e miniatura.
   O link é o título; um ::after estica a área clicável pela linha inteira,
   sem aninhar link dentro de link. Usada na listagem e no "Mais do blog". */
export function BlogLinha({ artigo, dataExtenso }: { artigo: ArtigoResumo; dataExtenso: string }) {
  return (
    <article className={s.linha}>
      <div className={s.linhaTexto}>
        <p className={s.meta}>
          <span className={s.categoria}>{artigo.categoria}</span>
          <time dateTime={artigo.data}>{dataExtenso}</time>
          {artigo.rascunho && <span className={s.rascunho}>Rascunho</span>}
        </p>
        <h3 className={s.linhaTitulo}>
          <Link href={`/blog/${artigo.slug}`} className={s.linhaLink}>
            {artigo.titulo}
          </Link>
        </h3>
        <p className={s.linhaResumo}>{artigo.resumo}</p>
      </div>
      {artigo.capa && (
        <div className={s.miniatura}>
          <Image src={artigo.capa} alt="" fill sizes="(max-width: 767px) 100vw, 240px" />
        </div>
      )}
    </article>
  );
}
