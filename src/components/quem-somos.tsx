"use client";

import { useEffect, useRef, useState } from "react";
import s from "./quem-somos.module.css";

/* Quem somos — identidade nova.

   Comportamento tirado da seção "Nosso processo" do tarqstudio.com, medido no
   navegador e reimplementado aqui (sem GSAP, com sticky):
   - o título vem em duas palavras nas pontas, cada uma dentro de uma janela
     com overflow escondido; quando o topo da seção passa da metade da tela,
     as duas deslizam para dentro (uma vez só, ~0,8s, desaceleração forte)
   - a seção prende na tela e a faixa de etapas corre na horizontal na mesma
     medida da rolagem: 1px de faixa por 1px de rolagem, pelo tanto que a faixa
     excede a largura visível
   - cada etapa: número, título em caixa-alta em duas linhas, e uma régua com
     fio horizontal e um tique vertical no começo
   O que saiu, a pedido do dono: as fotos e os textos de cada etapa.

   prefers-reduced-motion: nada prende nem desliza; as etapas viram uma grade. */

// Ordem definida pelo dono. A quebra de linha (\n) separa as duas linhas
// do nome, como no desenho da referência.
const ETAPAS = [
  "Agência de\nPublicidade",
  "Marketing\nDigital",
  "Tráfego\nPago",
  "Branding",
  "Sites, Landing Pages,\nSEO",
  "Produção de filmes\npublicitários",
  "Eventos",
  "Assessoria\nde Imprensa",
];

export function QuemSomos() {
  const trilhaRef = useRef<HTMLElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const faixaRef = useRef<HTMLOListElement>(null);
  const [entrou, setEntrou] = useState(false);

  useEffect(() => {
    const trilha = trilhaRef.current!;
    const palco = palcoRef.current!;
    const faixa = faixaRef.current!;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)");

    // Título: dispara quando o topo da seção cruza a metade da tela.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setEntrou(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -50% 0px" },
    );
    io.observe(trilha);

    // Faixa: quanto ela excede a largura útil do palco é o percurso da rolagem.
    let percurso = 0;
    let quadro = 0;
    const medir = () => {
      if (quieto.matches) {
        percurso = 0;
        trilha.style.removeProperty("--percurso");
        faixa.style.transform = "";
        return;
      }
      const estilo = getComputedStyle(palco);
      const util = palco.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
      percurso = Math.max(0, faixa.scrollWidth - util);
      trilha.style.setProperty("--percurso", `${percurso}px`);
      mover();
    };
    const mover = () => {
      quadro = 0;
      if (quieto.matches || percurso === 0) return;
      const p = Math.min(1, Math.max(0, -trilha.getBoundingClientRect().top / percurso));
      faixa.style.transform = `translate3d(${(-p * percurso).toFixed(1)}px, 0, 0)`;
    };
    const aoRolar = () => {
      if (!quadro) quadro = requestAnimationFrame(mover);
    };

    const ro = new ResizeObserver(medir);
    ro.observe(palco);
    ro.observe(faixa);
    addEventListener("scroll", aoRolar, { passive: true });
    quieto.addEventListener("change", medir);
    medir();

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(quadro);
      removeEventListener("scroll", aoRolar);
      quieto.removeEventListener("change", medir);
    };
  }, []);

  return (
    <section ref={trilhaRef} className={s.trilha} id="quem-somos" aria-labelledby="quem-somos-titulo">
      <div ref={palcoRef} className={s.palco}>
        <h2 id="quem-somos-titulo" className={s.titulo} data-entrou={entrou}>
          <span className={s.janela}>
            <span className={s.palavra}>A</span>
          </span>{" "}
          <span className={s.janela}>
            <span className={`${s.palavra} ${s.destaque}`}>Wordcom</span>
          </span>
        </h2>

        <ol ref={faixaRef} className={s.faixa}>
          {ETAPAS.map((titulo, i) => (
            <li key={titulo} className={s.etapa}>
              <div className={s.cabeca}>
                <span className={s.numero} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={s.nome}>{titulo}</h3>
              </div>
              <div className={s.regua} aria-hidden="true">
                <span className={s.fio} />
                <span className={s.tique} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
