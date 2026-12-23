"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { OptionWheel } from "@/components/ui/option-wheel";
import titulo from "./quem-somos.module.css";
import s from "./quem-somos-roda.module.css";

/* Quem somos — TESTE com o Option Wheel (pedido do dono, a confirmar).
   A versão anterior continua inteira em quem-somos.tsx; para voltar, basta
   trocar o import em page.tsx de QuemSomosRoda para QuemSomos.

   O título "A Wordcom" é o mesmo da versão anterior (mesmas classes e a
   mesma entrada das duas palavras). Abaixo, os serviços na ordem definida
   pelo dono, numa roda: roxo #8f26c1 nos itens, laranja #ff5f01 no ativo,
   sobre o bloco branco. Laranja sobre branco mede 3:1 — vale só porque o
   ativo é texto grande (≥ 33px em peso 500 no celular, 56px no desktop).

   A seção PRENDE na tela (pedido do dono): enquanto ela está presa, a
   rolagem da página gira a roda, um serviço a cada PASSO_TELA de rolagem;
   passado o último, a página segue. Mesmo esquema de trilha + palco sticky
   da versão anterior. Clique ou teclado num serviço rola a página até ele.
   Com prefers-reduced-motion nada prende: a roda fica solta, com a
   interação própria do componente. */

// rolagem que cada serviço ocupa, em fração da altura da tela
const PASSO_TELA = 0.45;

// Linha do serviço ativo dentro da roda, de cima para baixo conforme a
// rolagem: no começo ele fica no alto (serviços seguintes abaixo) e no fim
// perto da base (anteriores acima). Com o centro fixo em 50%, a metade de
// baixo sobrava vazia ao chegar no último — o espaço em branco que o dono
// pediu para tirar.
const CENTRO_INICIO = 34;
const CENTRO_FIM = 84;

const SERVICOS = [
  "Agência de Publicidade",
  "Marketing Digital",
  "Tráfego Pago",
  "Branding",
  "Sites, Landing Pages, SEO",
  "Produção de filmes publicitários",
  "Eventos",
  "Assessoria de Imprensa",
];

// Tamanho da roda por degrau de tela. O fontSize entra na conta da altura de
// linha (JS), por isso não dá para trocar só no CSS.
// No celular a fonte cresce e o item longo quebra em duas linhas (spacing
// maior para caber), em vez de sair cortado da tela.
const DEGRAUS = [
  { mq: "(max-width: 767px)", fontSize: 2.1, spacing: 2.3, inset: 20, quebra: true },
  { mq: "(max-width: 1024px)", fontSize: 2.4, spacing: 1.4, inset: 40, quebra: false },
] as const;
const PADRAO = { fontSize: 3.5, spacing: 1.4, inset: 64, quebra: false };

function assinarQuieto(cb: () => void) {
  const m = matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const lerQuieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function assinar(cb: () => void) {
  const mqs = DEGRAUS.map((d) => matchMedia(d.mq));
  mqs.forEach((m) => m.addEventListener("change", cb));
  return () => mqs.forEach((m) => m.removeEventListener("change", cb));
}
const degrauAtual = () => DEGRAUS.findIndex((d) => matchMedia(d.mq).matches);

export function QuemSomosRoda() {
  const secao = useRef<HTMLElement>(null);
  const [entrou, setEntrou] = useState(false);
  const degrau = useSyncExternalStore(assinar, degrauAtual, () => -1);
  const medida = degrau >= 0 ? DEGRAUS[degrau] : PADRAO;
  const quieto = useSyncExternalStore(assinarQuieto, lerQuieto, () => false);
  const percursoRef = useRef(0);
  // a rolagem manda na roda direto, sem passar pelo estado do React (um
  // re-render da seção por quadro de rolagem pesava e engasgava)
  const roda = useRef<{ irPara: (posicao: number) => void }>(null);

  // trilha: uma tela + (n−1) passos; a posição da roda segue a rolagem
  useEffect(() => {
    const trilha = secao.current!;
    if (quieto) {
      trilha.style.removeProperty("--percurso");
      return;
    }
    let quadro = 0;
    const mover = () => {
      quadro = 0;
      const p = Math.min(1, Math.max(0, -trilha.getBoundingClientRect().top / (percursoRef.current || 1)));
      roda.current?.irPara(p * (SERVICOS.length - 1));
    };
    const medir = () => {
      percursoRef.current = Math.round(innerHeight * PASSO_TELA * (SERVICOS.length - 1));
      trilha.style.setProperty("--percurso", `${percursoRef.current}px`);
      mover();
    };
    const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(mover); };
    medir();
    addEventListener("scroll", aoRolar, { passive: true });
    addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(quadro);
      removeEventListener("scroll", aoRolar);
      removeEventListener("resize", medir);
    };
  }, [quieto]);

  // clique/teclado: rola a página até o ponto da trilha daquele serviço
  const escolher = useCallback((i: number) => {
    const trilha = secao.current!;
    const topo = trilha.getBoundingClientRect().top + scrollY;
    scrollTo({ top: topo + (i / (SERVICOS.length - 1)) * percursoRef.current, behavior: "smooth" });
  }, []);

  // Título: dispara quando o topo da seção cruza a metade da tela.
  useEffect(() => {
    const el = secao.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setEntrou(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -50% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={secao} className={s.trilha} id="quem-somos" aria-labelledby="quem-somos-titulo">
      <div className={s.palco}>
      <h2 id="quem-somos-titulo" className={`${titulo.titulo} ${s.titulo}`} data-entrou={entrou}>
        <span className={titulo.janela}>
          <span className={titulo.palavra}>A</span>
        </span>{" "}
        <span className={titulo.janela}>
          <span className={`${titulo.palavra} ${titulo.destaque}`}>Wordcom</span>
        </span>
      </h2>

      <div className={s.roda}>
        <OptionWheel
          items={SERVICOS}
          defaultSelected={0}
          side="left"
          fontSize={medida.fontSize}
          spacing={medida.spacing}
          inset={medida.inset}
          controle={quieto ? undefined : roda}
          // a página já vem suavizada pelo Lenis; 200ms por cima deixava a
          // roda pesada, sempre atrás da rolagem
          smoothing={quieto ? undefined : 90}
          centro={quieto ? undefined : { inicio: CENTRO_INICIO, fim: CENTRO_FIM }}
          onEscolher={quieto ? undefined : escolher}
          style={medida.quebra ? { ["--ow-quebra" as string]: "normal", ["--ow-entrelinha" as string]: 1.1, ["--ow-largura-max" as string]: `calc(100% - ${medida.inset * 2}px)` } : undefined}
          // Sem desfoque: refazer o blur dos 8 textos grandes a cada quadro
          // era o que mais pesava na rolagem (medido: 10–18 quadros lentos
          // em 240 com blur, 0–4 sem). A transparência dos itens distantes
          // continua dando a profundidade da roda.
          blur={0}
          textColor="#8f26c1"
          activeColor="#ff5f01"
          aria-label="Serviços da Wordcom"
        />
      </div>
      </div>
    </section>
  );
}
