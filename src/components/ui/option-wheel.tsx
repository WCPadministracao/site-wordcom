"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from "react";
import s from "./option-wheel.module.css";

/* Option Wheel (@amitgajare2, 21st.dev), porte do código publicado da demo.
   Mesma matemática e os mesmos padrões:

   - cada item fica num arco: o ângulo é (distância ao centro × tilt), o
     raio é altura-da-linha / tilt; y = raio·sen(ângulo), x = −raio·(1−cos)
     × curve, e o item gira junto com o ângulo;
   - opacidade cai `fade` por linha (piso `minOpacity`), blur cresce `blur`
     px por linha, a cor mistura do inativo para o ativo pela proximidade
     (--ow-p) e o ativo ganha peso 500 contra 200 dos outros;
   - a posição persegue o alvo com suavização exponencial (`smoothing` ms)
     num requestAnimationFrame que para sozinho quando chega;
   - roda do mouse move fração de linha e encaixa 140ms depois de parar;
     arrastar move livre e encaixa ao soltar; clique leva ao item; setas do
     teclado andam de um em um.

   Diferenças deliberadas, porque aqui a roda mora no meio de uma página que
   rola (na demo ela é a página inteira):
   - nas pontas (primeiro item rolando para cima, último rolando para baixo)
     a roda do mouse NÃO é capturada e a página segue rolando; no original a
     página ficava presa enquanto o cursor estivesse em cima;
   - no toque, o arrasto que passa da ponta continua rolando a página pelo
     que sobrou, para o dedo não ficar preso na seção;
   - sem som (o original aceita um arquivo de áudio opcional; a demo não usa);
   - com prefers-reduced-motion a troca é imediata, sem a perseguição;
   - modo controlado (`posicao`): quem manda é a rolagem da página (a seção
     prende na tela e gira a roda). Aí a roda não captura a roda do mouse nem
     o arrasto, e clique/teclado pedem a troca por `onEscolher`. */

type Props = {
  items: string[];
  defaultSelected?: number;
  onChange?: (index: number, item: string) => void;
  textColor?: string;
  activeColor?: string;
  side?: "left" | "right";
  fontSize?: number;
  spacing?: number;
  curve?: number;
  tilt?: number;
  blur?: number;
  fade?: number;
  minOpacity?: number;
  smoothing?: number;
  inset?: number;
  draggable?: boolean;
  /** Posição controlada de fora (índice fracionário). */
  posicao?: number;
  /** Modo controlado sem re-render: quem controla chama `irPara` direto a
      cada quadro de rolagem, em vez de mudar `posicao` (que redesenhava a
      seção inteira pelo React a cada quadro). */
  controle?: Ref<{ irPara: (posicao: number) => void }>;
  /** Pedido de troca por clique/teclado no modo controlado. */
  onEscolher?: (index: number) => void;
  /** Linha do item ativo (% da altura) indo de `inicio` no primeiro item a
      `fim` no último. Calculada no mesmo quadro suavizado dos itens: se
      viesse de fora, a linha andaria na hora e os itens atrasados, e eles
      faziam vai-e-volta na tela. Sem isto a linha fica no meio (50%). */
  centro?: { inicio: number; fim: number };
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
};

export function OptionWheel({
  items,
  defaultSelected = 3,
  onChange,
  textColor = "#a6a6a6",
  activeColor = "#ffffff",
  side = "left",
  fontSize = 3,
  spacing = 1.4,
  curve = 1,
  tilt = 6,
  blur = 2,
  fade = 0.25,
  minOpacity = 0.05,
  smoothing = 200,
  inset = 80,
  draggable = true,
  posicao,
  controle,
  onEscolher,
  centro,
  className,
  style,
  "aria-label": ariaLabel = "Option wheel",
}: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const linhas = useRef<(HTMLDivElement | null)[]>([]);
  const atual = useRef(defaultSelected);
  const alvo = useRef(defaultSelected);
  const quadro = useRef<number | null>(null);
  const ultimoT = useRef(0);
  const cfg = useRef({ count: 0, rowH: 1, curve, tilt, blur, fade, minOpacity, side, smoothing, draggable, items, centro });
  const aoMudar = useRef(onChange);
  const avisado = useRef(defaultSelected);
  const encaixe = useRef<number | null>(null);
  const arrasto = useRef<{ y: number; inicio: number; id: number; ultimoY: number } | null>(null);
  const arrastando = useRef(false);
  const [selecionado, setSelecionado] = useState(defaultSelected);
  const [pegando, setPegando] = useState(false);

  const rem = typeof window !== "undefined" ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16 : 16;
  const quieto = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const controlada = posicao !== undefined || controle != null;
  const escolher = useRef(onEscolher);
  const rowH = Math.max(fontSize * spacing * rem, 1);
  // configuração lida pelo laço de animação; atualizada depois do render
  // (escrever em ref durante o render é proibido pelas regras do React)
  useLayoutEffect(() => {
    escolher.current = onEscolher;
    aoMudar.current = onChange;
    cfg.current = {
      count: items.length,
      rowH,
      curve, tilt, blur, fade, minOpacity, side,
      smoothing: quieto ? 1 : smoothing,
      draggable: draggable && !controlada, items, centro,
    };
  });

  const passo = useRef<(t: number) => void>(() => {});
  useLayoutEffect(() => {
    passo.current = (t: number) => {
    // O laço não é reiniciado a cada pedido (ver animar), mas o 1º quadro
    // pode ter carimbo anterior ao performance.now() do início: sem o piso
    // em 0, dt negativo fazia a roda andar para trás um instante — o
    // "travado" da rolagem.
    const dt = Math.max(0, Math.min((t - ultimoT.current) / 1000, 0.05));
    ultimoT.current = t;
    const c = cfg.current;
    const tau = Math.max(c.smoothing, 1) / 1000;
    const k = 1 - Math.exp(-dt / tau);
    const destino = alvo.current;
    let pos = atual.current + (destino - atual.current) * k;
    const chegou = Math.abs(destino - pos) < 0.001;
    if (chegou) pos = destino;
    atual.current = pos;

    if (c.centro && raiz.current) {
      const p = c.count > 1 ? Math.min(1, Math.max(0, pos / (c.count - 1))) : 0;
      raiz.current.style.setProperty("--ow-centro", `${(c.centro.inicio + (c.centro.fim - c.centro.inicio) * p).toFixed(3)}%`);
    }

    const dir = c.side === "right" ? -1 : 1;
    const ang = (c.tilt * Math.PI) / 180;
    const raio = ang > 5e-4 ? c.rowH / ang : 0;
    for (let i = 0; i < c.count; i++) {
      const el = linhas.current[i];
      if (!el) continue;
      const d = i - pos;
      const ad = Math.abs(d);
      let x = 0;
      let y = d * c.rowH;
      let rot = 0;
      if (raio > 0) {
        const a = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * ang));
        y = raio * Math.sin(a);
        x = -dir * raio * (1 - Math.cos(a)) * c.curve;
        rot = (dir * a * 180) / Math.PI;
      }
      el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
      el.style.opacity = String(Math.max(c.minOpacity, 1 - ad * c.fade));
      el.style.filter = c.blur > 0 ? `blur(${(ad * c.blur).toFixed(2)}px)` : "none";
      el.style.setProperty("--ow-p", Math.max(0, 1 - Math.min(ad, 1)).toFixed(4));
    }
    quadro.current = chegou ? null : requestAnimationFrame((q) => passo.current(q));
    };
  }, []);

  // Se o laço já está rodando, só o alvo muda: ele persegue o novo alvo no
  // próximo quadro. Antes cada pedido cancelava e recomeçava o laço — com a
  // rolagem pedindo a cada quadro, o tempo zerava sem parar.
  const animar = useCallback(() => {
    if (quadro.current != null) return;
    ultimoT.current = performance.now();
    quadro.current = requestAnimationFrame((q) => passo.current(q));
  }, []);

  const irPara = useCallback((destino: number, encaixar: boolean) => {
    const c = cfg.current;
    let d = Math.min(Math.max(destino, 0), Math.max(c.count - 1, 0));
    if (encaixar) d = Math.round(d);
    alvo.current = d;
    const idx = ((Math.round(d) % c.count) + c.count) % c.count;
    if (idx !== avisado.current) {
      avisado.current = idx;
      setSelecionado(idx);
      aoMudar.current?.(idx, c.items[idx]);
    }
    animar();
  }, [animar]);

  // roda do mouse: fração de linha por evento, encaixe 140ms depois
  useEffect(() => {
    const el = raiz.current;
    if (!el || controlada) return;
    const aoRodar = (e: WheelEvent) => {
      const c = cfg.current;
      const delta = e.deltaMode === 1 ? e.deltaY * 24 : e.deltaY;
      // nas pontas a página continua rolando (diferença deliberada, ver topo)
      if ((delta < 0 && alvo.current <= 0) || (delta > 0 && alvo.current >= c.count - 1)) return;
      e.preventDefault();
      // o Lenis (rolagem suave do site) escuta a roda na janela e ignora o
      // preventDefault: sem isto a página rolava junto com a roda
      e.stopPropagation();
      irPara(alvo.current + Math.max(-1, Math.min(1, delta / c.rowH)), false);
      if (encaixe.current) clearTimeout(encaixe.current);
      encaixe.current = window.setTimeout(() => irPara(alvo.current, true), 140);
    };
    el.addEventListener("wheel", aoRodar, { passive: false });
    return () => {
      el.removeEventListener("wheel", aoRodar);
      if (encaixe.current) clearTimeout(encaixe.current);
    };
  }, [irPara, controlada]);

  const aoApertar = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (!cfg.current.draggable) return;
    arrasto.current = { y: e.clientY, inicio: alvo.current, id: e.pointerId, ultimoY: e.clientY };
    arrastando.current = false;
    setPegando(true);
  }, []);

  const aoMover = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const a = arrasto.current;
    if (!a) return;
    const dy = e.clientY - a.y;
    if (!arrastando.current && Math.abs(dy) > 4) {
      arrastando.current = true;
      raiz.current?.setPointerCapture(a.id);
    }
    if (!arrastando.current) return;
    const c = cfg.current;
    const bruto = a.inicio - dy / c.rowH;
    // toque: o que passa da ponta rola a página (diferença deliberada)
    if (e.pointerType !== "mouse") {
      const brutoAntes = a.inicio - (a.ultimoY - a.y) / c.rowH;
      const fora = (v: number) => (v < 0 ? v : v > c.count - 1 ? v - (c.count - 1) : 0);
      const sobra = (fora(bruto) - fora(brutoAntes)) * c.rowH;
      if (sobra) window.scrollBy(0, sobra);
    }
    a.ultimoY = e.clientY;
    irPara(bruto, false);
  }, [irPara]);

  const aoSoltar = useCallback(() => {
    if (!arrasto.current) return;
    arrasto.current = null;
    setPegando(false);
    if (arrastando.current) irPara(alvo.current, true);
  }, [irPara]);

  const aoClicar = useCallback((i: number) => {
    if (arrastando.current) return;
    if (escolher.current) { escolher.current(i); return; }
    irPara(i, true);
  }, [irPara]);

  const aoTecla = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    let d: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") d = -1;
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") d = 1;
    else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const prox = e.key === "Home" ? 0 : cfg.current.count - 1;
      if (escolher.current) escolher.current(prox);
      else irPara(prox, true);
      return;
    }
    if (d != null) {
      e.preventDefault();
      const prox = Math.min(Math.max(Math.round(alvo.current) + d, 0), cfg.current.count - 1);
      if (escolher.current) escolher.current(prox);
      else irPara(prox, true);
    }
  }, [irPara]);

  // reposiciona quando as medidas mudam (ex.: troca de tamanho de fonte)
  useEffect(() => {
    irPara(alvo.current, false);
  }, [items, fontSize, spacing, curve, tilt, blur, fade, minOpacity, side, smoothing, irPara]);

  // modo controlado: segue a posição que vem de fora
  useEffect(() => {
    if (posicao !== undefined) irPara(posicao, false);
  }, [posicao, irPara]);
  useImperativeHandle(controle, () => ({ irPara: (p: number) => irPara(p, false) }), [irPara]);

  useEffect(() => () => {
    if (quadro.current != null) cancelAnimationFrame(quadro.current);
    quadro.current = null;
  }, []);

  const idBase = ariaLabel.replace(/\W+/g, "-").toLowerCase();

  return (
    <div
      ref={raiz}
      role="listbox"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-activedescendant={`${idBase}-${selecionado}`}
      className={`${s.roda} ${controlada ? s.controlada : ""} ${pegando ? s.pegando : ""} ${className ?? ""}`}
      style={{
        ...style,
        ["--ow-text-color" as string]: textColor,
        ["--ow-active-color" as string]: activeColor,
        ["--ow-font-size" as string]: `${fontSize}rem`,
        ["--ow-inset" as string]: `${inset}px`,
      }}
      onPointerDown={aoApertar}
      onPointerMove={aoMover}
      onPointerUp={aoSoltar}
      onPointerCancel={aoSoltar}
      onKeyDown={aoTecla}
    >
      {items.map((item, i) => (
        <div
          key={`${item}-${i}`}
          id={`${idBase}-${i}`}
          ref={(el) => { linhas.current[i] = el; }}
          role="option"
          aria-selected={selecionado === i}
          className={`${s.item} ${side === "right" ? s.direita : s.esquerda} ${selecionado === i ? s.ativo : ""}`}
          onClick={() => aoClicar(i)}
        >
          {item}
        </div>
      ))}
    </div>
  );
}
