"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { MARCAS } from "@/lib/marcas-clientes";
import s from "./marcas-marquee.module.css";

/* Marcas que já escolheram a WordCom.

   Faixa no desenho do Marquee (@algorizetech, 21st.dev, "avara-marquee",
   exemplo de logos), lida do código publicado da demo: logos em silhueta
   escura a 50% (brightness(0) + opacity .5) que voltam à cor oficial no
   hover, 500ms em cubic-bezier(0.22,1,0.36,1); rolagem lenta e contínua;
   borda que some em degradê suave; pausa no hover; entrada com desfoque.

   Pedidos do dono por cima do componente:
   - o botão "Ver todas" abre logo abaixo um painel com TODAS as marcas,
     também escuras e com a cor oficial no hover (só pelo clique: a primeira
     versão abria também ao passar o mouse na faixa, e o dono preferiu só o
     clique);
   - no celular não há a cor no hover (não existe hover de verdade no toque);
   - no celular as logos são menores, para várias aparecerem ao mesmo tempo.

   A abertura mede a altura real do painel em JS e anima até ela (receita de
   accordion: curta, ease-out). */

export function MarcasMarquee() {
  const [aberto, setAberto] = useState(false);
  const [altura, setAltura] = useState(0);
  const painelId = useId();
  const conteudo = useRef<HTMLDivElement>(null);

  // mede a altura do conteúdo do painel (muda com a largura da tela)
  useLayoutEffect(() => {
    const el = conteudo.current;
    if (!el) return;
    const medir = () => setAltura(el.scrollHeight);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      className={s.vitrine}
      data-aberto={aberto ? "true" : "false"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && aberto) setAberto(false);
      }}
    >
      <ul className="soLeitor" aria-label="Marcas que escolheram a WordCom">
        {MARCAS.map((m) => <li key={m.nome}>{m.nome}</li>)}
      </ul>

      {/* faixa: duas cópias iguais; a trilha anda -50% e emenda sem salto */}
      <div className={s.faixa} aria-hidden="true">
        <div className={s.trilha}>
          {[0, 1].map((copia) => (
            <div className={s.grupo} key={copia}>
              {MARCAS.map((m) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={m.nome}
                  className={s.logo}
                  src={m.imagem}
                  alt=""
                  width={m.largura}
                  height={m.altura}
                  draggable={false}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className={s.acao}>
        <button
          type="button"
          className={s.botao}
          aria-expanded={aberto}
          aria-controls={painelId}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? "Ver menos" : "Ver todas"}
        </button>
      </div>

      <div
        id={painelId}
        className={s.painel}
        style={{ height: aberto ? altura : 0 }}
        inert={!aberto}
      >
        <div ref={conteudo} className={s.painelConteudo}>
          <ul className={s.grade}>
            {MARCAS.map((m) => (
              <li key={m.nome} className={s.celula}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={s.logo}
                  src={m.imagem}
                  alt={m.nome}
                  width={m.largura}
                  height={m.altura}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
