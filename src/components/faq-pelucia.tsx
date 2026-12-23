"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import s from "./faq-pelucia.module.css";

/* FAQ — porte do Plush Desk FAQ (@kedhareswer, 21st.dev), lido do código
   publicado da demo. Mesmo comportamento:

   - fundo de pelúcia com paralaxe e um brilho que segue o ponteiro, com
     amortecimento exponencial (rAF que para sozinho ao chegar);
   - painel branco: título em duas linhas que sobem por janelas, mascote que
     entra depois, perguntas em cascata (0,6s + 70ms por item);
   - sanfona de uma pergunta aberta por vez (grid-template-rows 0fr → 1fr,
     .72s), com o "+" girando e a resposta entrando com atraso;
   - humor do mascote: normal / olhando (ponteiro ou foco na lista) /
     acenando (ao abrir uma pergunta e 2s depois de a seção entrar na tela),
     com um "boing" a cada troca;
   - setas ↑ ↓, Home e End andam entre as perguntas;
   - a lista reserva a altura da maior resposta, para o painel não pular.

   Adaptações para o site (decisões do dono):
   - pelúcia PRETA (textura original dessaturada), destaques em laranja;
     Lexend no título e Montserrat no texto, no lugar de Newsreader/Figtree;
   - o mascote é o polvo de pelúcia da WordCom, em três imagens (normal,
     olhando, acenando) geradas pelo dono. No original só uma faixa de cima
     troca por cima da base; aqui a imagem troca INTEIRA, porque as três
     imagens geradas não são idênticas fora do rosto (o tentáculo que acena
     desce até a mesa) e a faixa deixaria uma emenda. Na tela o efeito é o
     mesmo. */

export type PerguntaFaq = { pergunta: string; resposta: ReactNode };

type Mascote = { normal: string; olhando: string; acenando: string };

const MASCOTE_PADRAO: Mascote = {
  normal: "/midia/faq/polvo-vilao-normal.webp",
  olhando: "/midia/faq/polvo-vilao-olhando.webp",
  acenando: "/midia/faq/polvo-vilao-acenando.webp",
};

type Props = {
  id?: string;
  titulo: [string, string];
  itens: PerguntaFaq[];
  mascote?: Mascote;
  abertaInicial?: number | null;
};

// imagens quadradas (600×600)
const MASCOTE_L = 600;
const MASCOTE_A = 600;
const VAO_TITULO = 24;

// mesmas funções do original
const humor = (acenando: boolean, olhando: boolean) => (acenando ? 2 : olhando ? 1 : 0);
const proximo = (i: number, tecla: string, n: number) =>
  tecla === "ArrowDown" ? (i + 1) % n : tecla === "ArrowUp" ? (i - 1 + n) % n : tecla === "Home" ? 0 : tecla === "End" ? n - 1 : -1;
const alturaLista = (alturas: number[], vao: number, extra: number) =>
  alturas.length ? alturas.reduce((a, b) => a + b, 0) + vao * (alturas.length - 1) + extra : 0;
const topoPainel = (alto: number, conteudo: number, resposta: number) =>
  Math.round(Math.max(12, Math.min((alto - conteudo) / 2, alto - 12 - conteudo - resposta)));
const amortecer = (atual: number, alvo: number, tau: number, dt: number) => alvo + (atual - alvo) * Math.exp(-dt / tau);


export function FaqPelucia({ id = "faq", titulo, itens, mascote = MASCOTE_PADRAO, abertaInicial = null }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);
  const [aberta, setAberta] = useState<number | null>(abertaInicial);
  const [olhando, setOlhando] = useState(false);
  const [acenando, setAcenando] = useState(false);
  const [entrou, setEntrou] = useState(false);
  const [altLista, setAltLista] = useState(0);
  const [altEsquerda, setAltEsquerda] = useState(0);
  const [topo, setTopo] = useState<number | null>(null);
  const [mascoteMax, setMascoteMax] = useState(0);
  // celular: deslocamento do polvo para ficar no meio das perguntas FECHADAS
  // (a lista reserva embaixo a altura da maior resposta; centralizar pela
  // lista inteira deixava o polvo abaixo do meio)
  const [meioMascote, setMeioMascote] = useState<number | null>(null);
  // desktop: deslocamento da lista para as perguntas FECHADAS ficarem no meio
  // da coluna do título + polvo (pedido do dono); abrir cresce para baixo
  const [desceLista, setDesceLista] = useState(0);
  const [boing, setBoing] = useState(0);
  const timerAceno = useRef(0);

  const h = humor(acenando, olhando);
  const humorAnterior = useRef(h);
  useEffect(() => {
    if (humorAnterior.current !== h) {
      humorAnterior.current = h;
      setBoing((b) => b + 1);
    }
  }, [h]);

  const acenarPor = (ms: number) => {
    window.clearTimeout(timerAceno.current);
    setAcenando(true);
    timerAceno.current = window.setTimeout(() => setAcenando(false), ms);
  };
  useEffect(() => () => window.clearTimeout(timerAceno.current), []);

  // entrada: quando 25% da seção aparece; aceno 2s depois
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    const ir = () => {
      setEntrou(true);
      t = window.setTimeout(() => acenarPor(1500), quieto ? 400 : 2000);
    };
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          io.disconnect();
          ir();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  // medidas: reserva a maior resposta; no desktop, mascote e topo do painel
  useLayoutEffect(() => {
    const el = raiz.current;
    const ul = lista.current;
    if (!el || !ul) return;
    const medir = () => {
      const perguntas = [...ul.querySelectorAll<HTMLElement>("[data-pergunta]")];
      const respostas = [...ul.querySelectorAll<HTMLElement>("[data-resposta]")];
      const filhos = ul.children;
      const bordas = 2 * perguntas.length;
      const maiorResposta = respostas.length ? Math.max(...respostas.map((r) => r.offsetHeight)) : 0;
      // Altura de referência = a da TELA, não a da seção: aqui a seção cresce
      // quando a resposta abre (no original ela tinha altura fixa), e medir
      // por ela recalculava o topo e fazia o painel pular.
      const alto = window.innerHeight;
      if (el.clientWidth >= 760 && alto > 520) {
        const hs = perguntas.map((p) => p.getBoundingClientRect().height);
        const r0 = (filhos[0] as HTMLElement).getBoundingClientRect();
        const vao = filhos.length > 1 ? (filhos[1] as HTMLElement).getBoundingClientRect().top - r0.bottom : 0;
        const fechada = alturaLista(hs, vao, 0) + bordas;
        const tituloH = el.querySelector<HTMLElement>("[data-titulo]")!.getBoundingClientRect().height;
        // O polvo fica no tamanho cheio do CSS (pedido do dono: com poucas
        // perguntas ele encolhia para caber na altura da lista). Se ele for
        // mais alto que a lista, a coluna da esquerda é que cresce.
        setMascoteMax(0);
        const mascoteH = ((el.querySelector<HTMLElement>("[data-mascote]")?.offsetWidth ?? 0) * MASCOTE_A) / MASCOTE_L;
        const esquerda = Math.max(fechada, tituloH + VAO_TITULO + mascoteH);
        const desce = Math.max(0, Math.round((esquerda - fechada) / 2));
        setDesceLista((a) => (a === desce ? a : desce));
        // padding do painel medido pelo título (a lista agora tem margem própria)
        const padTopo = el.querySelector<HTMLElement>("[data-titulo]")!.offsetTop;
        const t = topoPainel(alto, 2 * padTopo + esquerda, maiorResposta);
        setAltLista(0);
        setAltEsquerda((a) => (Math.abs(a - esquerda) > 0.25 ? esquerda : a));
        setMeioMascote(null);
        setTopo((a) => (a !== null && Math.abs(a - t) < 0.5 ? a : t));
      } else {
        const vao = filhos.length > 1 ? (filhos[1] as HTMLElement).offsetTop - ((filhos[0] as HTMLElement).offsetTop + (filhos[0] as HTMLElement).offsetHeight) : 0;
        // celular: sem reservar a altura da maior resposta (sobrava branco no
        // fim da seção — pedido do dono); a lista cresce só quando abre
        setAltLista(0);
        const fechadaCel = Math.ceil(alturaLista(perguntas.map((p) => p.offsetHeight), vao, 0)) + bordas;
        const alturaMascote = el.querySelector<HTMLElement>("[data-mascote]")?.offsetHeight ?? 0;
        const meio = Math.max(0, Math.round((fechadaCel - alturaMascote) / 2));
        setMeioMascote((a) => (a === meio ? a : meio));
        setAltEsquerda(0);
        setDesceLista(0);
        setTopo(null);
        setMascoteMax(0);
      }
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    document.fonts?.ready.then(medir);
    const t = window.setTimeout(medir, 1200);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, [itens]);

  // pelúcia: paralaxe + brilho seguindo o ponteiro, com amortecimento
  useEffect(() => {
    const el = raiz.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const atual = { x: 0, y: 0, lx: 70, ly: 30, so: 0 };
    const alvo = { x: 0, y: 0, lx: 70, ly: 30, so: 0 };
    let quadro = 0;
    let antes = 0;
    const passo = (t: number) => {
      const dt = antes ? Math.min(0.05, (t - antes) / 1000) : 1 / 60;
      antes = t;
      let mexendo = false;
      for (const k of ["x", "y", "lx", "ly", "so"] as const) {
        atual[k] = amortecer(atual[k], alvo[k], k === "so" ? 0.5 : 0.7, dt);
        if (Math.abs(atual[k] - alvo[k]) > (k === "lx" || k === "ly" ? 0.05 : 0.001)) mexendo = true;
        else atual[k] = alvo[k];
      }
      const st = el.style;
      st.setProperty("--px", atual.x.toFixed(4));
      st.setProperty("--py", atual.y.toFixed(4));
      st.setProperty("--lx", `${atual.lx.toFixed(2)}%`);
      st.setProperty("--ly", `${atual.ly.toFixed(2)}%`);
      st.setProperty("--so", atual.so.toFixed(3));
      quadro = mexendo ? requestAnimationFrame(passo) : 0;
      if (!quadro) antes = 0;
    };
    const chutar = () => {
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width;
      const fy = (e.clientY - r.top) / r.height;
      alvo.x = Math.max(-1, Math.min(1, fx * 2 - 1));
      alvo.y = Math.max(-1, Math.min(1, fy * 2 - 1));
      alvo.lx = fx * 100;
      alvo.ly = fy * 100;
      alvo.so = 1;
      chutar();
    };
    const sair = () => {
      alvo.x = 0;
      alvo.y = 0;
      alvo.so = 0;
      chutar();
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", sair);
    return () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", sair);
      cancelAnimationFrame(quadro);
    };
  }, []);

  const alternar = (i: number) => {
    const nova = aberta === i ? null : i;
    setAberta(nova);
    if (nova !== null) acenarPor(1300);
  };

  const aoTecla = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = proximo(i, e.key, itens.length);
    if (n < 0) return;
    e.preventDefault();
    botoes.current[n]?.focus();
  };

  const tituloId = `${id}-titulo`;

  return (
    <div
      ref={raiz}
      className={`${s.raiz} ${entrou ? s.dentro : ""}`}
      data-humor={h}
    >
      <div className={s.pelucia} aria-hidden="true" />
      <div className={s.brilho} aria-hidden="true" />
      <div className={s.sombra} aria-hidden="true" />

      <div
        className={s.painel}
        style={topo !== null ? ({ "--pt": `${topo}px` } as CSSProperties) : undefined}
      >
        <div className={s.esquerda} style={altEsquerda ? { height: `${altEsquerda}px` } : undefined}>
          <h2 id={tituloId} className={s.titulo} data-titulo>
            <span className={s.linha} style={{ "--d": ".42s" } as CSSProperties}>
              <span>{titulo[0]}</span>
            </span>
            <span className={`${s.linha} ${s.destaque}`} style={{ "--d": ".54s" } as CSSProperties}>
              <span>{titulo[1]}</span>
            </span>
          </h2>

          <div
            className={s.mascote}
            aria-hidden="true"
            data-mascote
            style={
              {
                ...(mascoteMax ? { "--mw": `${mascoteMax}px` } : {}),
                ...(meioMascote !== null ? { "--meio": `${meioMascote}px` } : {}),
              } as CSSProperties
            }
          >
            <div className={s.boing} data-b={boing ? (boing % 2 ? "a" : "b") : undefined}>
              {/* as três ficam carregadas e empilhadas; o humor decide qual aparece */}
              {(["normal", "olhando", "acenando"] as const).map((k, n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={k}
                  className={s.img}
                  data-camada={n}
                  src={mascote[k]}
                  width={MASCOTE_L}
                  height={MASCOTE_A}
                  alt=""
                  draggable={false}
                  decoding="async"
                />
              ))}
            </div>
          </div>
        </div>

        <ul
          ref={lista}
          className={s.lista}
          aria-labelledby={tituloId}
          style={
            {
              ...(altLista ? { "--lh": `${altLista}px` } : {}),
              ...(desceLista ? { marginTop: `${desceLista}px` } : {}),
            } as CSSProperties
          }
          onPointerEnter={() => setOlhando(true)}
          onPointerLeave={() => setOlhando(false)}
          onFocus={() => setOlhando(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOlhando(false);
          }}
        >
          {itens.map((item, i) => {
            const estaAberta = aberta === i;
            return (
              <li
                key={i}
                className={`${s.item} ${estaAberta ? s.aberta : ""}`}
                style={{ "--d": `${(0.6 + i * 0.07).toFixed(2)}s` } as CSSProperties}
              >
                <h3 className={s.perguntaH}>
                  <button
                    ref={(b) => {
                      botoes.current[i] = b;
                    }}
                    type="button"
                    className={s.pergunta}
                    id={`${id}-p-${i}`}
                    aria-expanded={estaAberta}
                    aria-controls={`${id}-r-${i}`}
                    onClick={() => alternar(i)}
                    onKeyDown={(e) => aoTecla(e, i)}
                    data-pergunta
                  >
                    <span className={s.mais} aria-hidden="true" />
                    <span className={s.textoPergunta}>{item.pergunta}</span>
                  </button>
                </h3>
                <div
                  className={s.resposta}
                  id={`${id}-r-${i}`}
                  role="region"
                  aria-labelledby={`${id}-p-${i}`}
                  inert={!estaAberta}
                >
                  <div className={s.respostaDentro}>
                    <div className={s.textoResposta} data-resposta>
                      {item.resposta}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
