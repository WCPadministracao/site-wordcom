"use client";

import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/* Digitação do TextType (React Bits), partida em duas peças para morar dentro
   do IrisScroll:

   - useTextType: o motor. Mesma máquina de estados do original (digitar,
     errar uma tecla vizinha, perceber, apagar, corrigir, pausar, apagar tudo,
     recomeçar), com os mesmos tempos e sorteios. Devolve quantas letras estão
     à mostra e o erro em curso, e quem usa decide como desenhar.
   - CursorTexto: o cursor em barra, absoluto, que desliza (gsap) até a
     posição medida e pisca suave, ficando aceso enquanto digita.

   Por que não o componente inteiro: o original monta a frase só com as letras
   já digitadas, então ela cresce enquanto digita. No IrisScroll a bolinha é
   medida no layout da frase a cada quadro e o círculo nasce dela; com a frase
   crescendo, a bolinha andaria. Aqui a frase ocupa o espaço inteiro desde o
   começo (as letras por digitar ficam invisíveis no lugar) e cursor e erro são
   desenhados por cima, sem ocupar espaço.

   Fora do original: uma frase só (o hero tem uma), sem variableSpeed, sem
   deleteMode "select" e sem reverseMode. prefers-reduced-motion fica com quem
   usa: o IrisScroll mostra a frase inteira e não monta o motor. */

type Typo = { plan: string[]; tail: string[]; fixing: boolean };

export type TextTypeOpcoes = {
  /** Intervalo entre letras digitadas, em ms. */
  typingSpeed?: number;
  /** Espera antes de começar a frase, em ms. */
  initialDelay?: number;
  /** Quanto a frase pronta fica antes de ser apagada, em ms. */
  pauseDuration?: number;
  /** Intervalo entre letras apagadas, em ms. */
  deletingSpeed?: number;
  /** De 0 a 1: com que frequência erra a tecla. */
  mistakes?: number;
  /** Apaga e digita de novo. Desligado, a frase fica. */
  loop?: boolean;
  /** Cor do cursor. */
  cursorColor?: string;
  /** Metade de uma piscada, em segundos. */
  cursorBlinkDuration?: number;
};

const NEIGHBORS: Record<string, string> = {
  a: "qwsz", b: "vghn", c: "xdfv", d: "serfcx", e: "wsdr", f: "drtgvc", g: "ftyhbv", h: "gyujnb",
  i: "ujko", j: "huikmn", k: "jiolm", l: "kop", m: "njk", n: "bhjm", o: "iklp", p: "ol", q: "wa",
  r: "edft", s: "awedxz", t: "rfgy", u: "yhji", v: "cfgb", w: "qase", x: "zsdc", y: "tghu", z: "asx",
  0: "9p", 1: "2q", 2: "13w", 3: "24e", 4: "35r", 5: "46t", 6: "57y", 7: "68u", 8: "79i", 9: "80o",
};

export const graphemes = (value: string): string[] => {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value), (part) => part.segment);
  }
  return Array.from(value);
};

const typoFor = (char: string): string | null => {
  const keys = NEIGHBORS[char.toLowerCase()];
  if (!keys) return null;
  const pick = keys[Math.floor(Math.random() * keys.length)];
  return char === char.toLowerCase() ? pick : pick.toUpperCase();
};

export function useTextType(
  text: string,
  { typingSpeed = 50, initialDelay = 0, pauseDuration = 2000, deletingSpeed = 30, mistakes = 0, loop = true }: TextTypeOpcoes,
  ativo = true,
) {
  const chars = useMemo(() => graphemes(text), [text]);
  const total = chars.length;
  const [count, setCount] = useState(0);
  const [typo, setTypo] = useState<Typo | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const lastTypo = useRef(-1);
  const shown = Math.min(count, total);

  useEffect(() => {
    if (!ativo) return;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const wait = (ms: number, next: () => void) => {
      timeout = setTimeout(next, ms);
    };

    if (!isDeleting) {
      if (typo) {
        if (!typo.fixing) {
          if (typo.tail.length < typo.plan.length) {
            wait(typingSpeed, () => setTypo({ ...typo, tail: typo.plan.slice(0, typo.tail.length + 1) }));
          } else {
            wait(260 + Math.random() * 320, () => setTypo({ ...typo, fixing: true }));
          }
        } else if (typo.tail.length) {
          wait(Math.max(45, deletingSpeed), () => setTypo({ ...typo, tail: typo.tail.slice(0, -1) }));
        } else {
          wait(90 + Math.random() * 140, () => setTypo(null));
        }
      } else if (shown < total) {
        const lead = shown === 0 ? initialDelay : 0;
        const next = shown;
        const wrong = mistakes > 0 && shown > 0 && lastTypo.current !== next ? typoFor(chars[next]) : null;
        if (wrong && Math.random() < Math.min(1, mistakes) * 0.16) {
          lastTypo.current = next;
          const plan = [wrong];
          const follow = chars[next + 1];
          if (follow && follow.trim() && Math.random() < 0.4) plan.push(follow);
          wait(lead + typingSpeed, () => setTypo({ plan, tail: [wrong], fixing: false }));
        } else {
          wait(lead + typingSpeed, () => setCount(shown + 1));
        }
      } else if (loop) {
        wait(pauseDuration, () => setIsDeleting(true));
      }
    } else if (shown > 0) {
      wait(deletingSpeed, () => setCount(shown - 1));
    } else {
      lastTypo.current = -1;
      wait(0, () => setIsDeleting(false));
    }

    return () => clearTimeout(timeout);
  }, [ativo, isDeleting, shown, total, chars, typo, loop, deletingSpeed, pauseDuration, initialDelay, typingSpeed, mistakes]);

  return { chars, shown, typo: typo?.tail ?? [] };
}

export type PosicaoCursor = { x: number; y: number; h: number };

/* O cursor em barra do TextType. `medir` devolve onde ele deve estar (em px,
   relativo ao pai posicionado); `versao` muda quando a posição pode ter mudado.
   Desliza em linha reta e salta quando troca de linha, como o original. */
export function CursorTexto({
  medir,
  versao,
  cor = "currentColor",
  piscada = 0.5,
  className,
}: {
  medir: () => PosicaoCursor | null;
  versao: number;
  cor?: string;
  piscada?: number;
  className?: string;
}) {
  const cursor = useRef<HTMLSpanElement>(null);
  const blink = useRef<HTMLSpanElement>(null);
  const timeline = useRef<ReturnType<typeof gsap.timeline> | null>(null);
  const retomar = useRef<ReturnType<typeof gsap.delayedCall> | null>(null);
  const ultima = useRef<PosicaoCursor | null>(null);
  const medirRef = useRef(medir);

  // Piscada suave: aceso, apaga devagar, acende devagar.
  useEffect(() => {
    const el = blink.current;
    if (!el) return;
    gsap.set(el, { opacity: 1 });
    const hold = piscada * 0.7;
    const fade = piscada * 0.45;
    const tl = gsap.timeline({ repeat: -1 });
    tl.to(el, { opacity: 0, duration: fade, ease: "sine.inOut" }, hold).to(
      el,
      { opacity: 1, duration: fade, ease: "sine.inOut" },
      hold + fade + piscada * 0.4,
    );
    timeline.current = tl;
    return () => {
      tl.kill();
      retomar.current?.kill();
      gsap.killTweensOf(el);
      timeline.current = null;
    };
  }, [piscada]);

  const posicionar = (instantaneo: boolean) => {
    const el = cursor.current;
    const p = medirRef.current();
    if (!el || !p) return;
    const antes = ultima.current;
    if (antes && Math.abs(antes.x - p.x) < 0.5 && Math.abs(antes.y - p.y) < 0.5 && Math.abs(antes.h - p.h) < 0.5) return;
    ultima.current = p;
    if (instantaneo || !antes || Math.abs(antes.y - p.y) > 1) {
      gsap.killTweensOf(el);
      gsap.set(el, { x: p.x, y: p.y, height: p.h });
    } else {
      gsap.to(el, { x: p.x, y: p.y, height: p.h, duration: 0.18, ease: "power3.out", overwrite: true });
    }
    // Aceso enquanto digita; volta a piscar logo depois.
    const tl = timeline.current;
    const b = blink.current;
    if (instantaneo || !tl || !b) return;
    tl.pause();
    retomar.current?.kill();
    gsap.to(b, { opacity: 1, duration: 0.12, ease: "power1.out" });
    retomar.current = gsap.delayedCall(0.12, () => tl.restart());
  };

  useLayoutEffect(() => {
    medirRef.current = medir;
    posicionar(false);
  });

  // Fonte carregando ou tela mudando de tamanho: reposiciona sem deslizar.
  useEffect(() => {
    const pai = cursor.current?.parentElement;
    if (!pai || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      ultima.current = null;
      posicionar(true);
    });
    ro.observe(pai);
    return () => ro.disconnect();
  }, []);

  return (
    <span
      ref={cursor}
      aria-hidden="true"
      data-versao={versao}
      className={className}
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", willChange: "transform" }}
    >
      <span
        ref={blink}
        style={{
          display: "block",
          width: "max(2px, 0.07em)",
          height: "100%",
          borderRadius: 1,
          background: cor,
        }}
      />
    </span>
  );
}
