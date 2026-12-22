"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CursorTexto, graphemes, useTextType, type PosicaoCursor, type TextTypeOpcoes } from "./text-type";
import s from "./iris-scroll.module.css";

/* IrisScroll (21st.dev), integrado ao projeto. O motor de rolagem é o
   original, sem mudança de números. O que mudou:
   - classes Tailwind portadas para iris-scroll.module.css (ver o cabeçalho de lá)
   - `media`: o círculo pode abrir sobre qualquer coisa (aqui, a logo 3D), e
     não só sobre uma foto. A foto continua aceita via `image`
   - `inside` (fundo dentro do círculo) e `inkInside` (cor da frase dentro dele),
     no lugar do branco fixo
   - `id`, `hint` e a frase como <h1> (`heading`), para a peça servir de hero
   - a dica de rolagem com opacidade cheia: a 0.75 ficava abaixo de 4.5:1
   - `--iris-k` (0 a 1, o quanto o círculo abriu) exposto no layer, para o
     conteúdo de dentro acompanhar a abertura
   - `ring`: um contorno no círculo, para quando o chão e o interior têm a
     mesma cor e o círculo sumiria. É um SVG que segue o mesmo centro e raio
     do recorte; o traço não escala com a abertura
   - `typing`: a frase é digitada (motor do TextType, ver text-type.tsx).
     A frase ocupa o espaço inteiro desde o começo, com as letras por digitar
     invisíveis no lugar, e cursor e erro de digitação são desenhados por cima.
     Assim a bolinha, medida no layout a cada quadro, não sai do lugar e a
     rolagem não muda. As duas cópias da frase leem o mesmo estado e andam
     juntas. Com movimento reduzido, a frase aparece inteira, como antes. */

export type IrisPhoto = { src: string; alt: string };

type Props = {
  /** The line of text. */
  text: string;
  /** Which word the circle sits in front of (0 is the first). Defaults to the last. */
  at?: number;
  /** The photo the circle opens onto. */
  image?: IrisPhoto;
  /** Or anything else the circle opens onto, drawn over `inside`. */
  media?: ReactNode;
  /** Shown over the opening once it fills the screen. */
  children?: ReactNode;
  /** How much page scroll the opening takes, in screen heights. */
  length?: number;
  /** The plain ground behind the text, and the text colour. */
  ground?: string;
  ink?: string;
  /** The colour inside the circle, and the text colour where the circle passes. */
  inside?: string;
  inkInside?: string;
  /** Colour of an outline around the circle; none when omitted. */
  ring?: string;
  /** Font weight of the line. */
  weight?: number;
  /** Render the line as the page's <h1>. */
  heading?: boolean;
  /** The scroll hint under the line. */
  hint?: string;
  /** Types the line out (TextType engine). The circle stays where it is. */
  typing?: TextTypeOpcoes;
  id?: string;
  className?: string;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * A line of text on a plain ground with a small circle set into it, like a word of its own. Scrolling opens
 * the circle: it grows and drifts to the middle until it fills the screen with what's inside it, the words
 * turning to `inkInside` where it passes over them and fading as they're covered.
 */
export function IrisScroll({
  text,
  at,
  image,
  media,
  children,
  length = 2,
  ground = "#f1efe9",
  ink = "#151515",
  inside = "#000000",
  inkInside = "#ffffff",
  ring,
  weight = 600,
  heading = false,
  hint = "Role",
  typing,
  id,
  className = "",
}: Props) {
  const host = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const lines = useRef<(HTMLElement | null)[]>([]);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const [arrived, setArrived] = useState(false);
  const words = text.split(" ");
  const slot = clamp(at ?? words.length - 1, 0, words.length);

  // Digitação: só com `typing` e sem movimento reduzido. `quieto` começa
  // falso para a frase já nascer pronta para digitar, sem piscar inteira antes.
  const [quieto, setQuieto] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const ler = () => setQuieto(q.matches);
    ler();
    q.addEventListener("change", ler);
    return () => q.removeEventListener("change", ler);
  }, []);
  const digitando = !!typing && !quieto;
  const { chars, shown, typo } = useTextType(text, typing ?? {}, digitando);
  // Letras de cada cópia, pelo índice na frase, para medir onde vai o cursor.
  const letras = useRef<(HTMLSpanElement | null)[][]>([[], []]);
  const erros = useRef<(HTMLSpanElement | null)[]>([]);
  // Onde a palavra i começa na frase (palavras separadas por um espaço).
  const letrasDe = words.map((w) => graphemes(w));
  const inicio = letrasDe.map((_, i) => letrasDe.slice(0, i).reduce((n, w) => n + w.length + 1, 0));

  // A letra que acabou de aparecer entra com o "fade" do TextType.
  const aparecer = useCallback((el: HTMLSpanElement | null) => {
    el?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: "cubic-bezier(0.25, 1, 0.5, 1)" });
  }, []);

  // Posição do cursor na cópia: antes da próxima letra, depois do erro em curso.
  const medir = (copy: number): PosicaoCursor | null => {
    const lista = letras.current[copy];
    const total = chars.length;
    let x: number, y: number, h: number;
    const prox = shown < total ? lista[shown] : null;
    if (prox) {
      x = prox.offsetLeft;
      y = prox.offsetTop;
      h = prox.offsetHeight;
    } else {
      const ult = lista[total - 1];
      if (!ult) return null;
      x = ult.offsetLeft + ult.offsetWidth;
      y = ult.offsetTop;
      h = ult.offsetHeight;
    }
    const erro = erros.current[copy];
    if (erro) {
      erro.style.transform = `translate(${x}px, ${y}px)`;
      x += erro.offsetWidth;
    }
    // A caixa medida é a da letra inteira (~1,25em); a barra do TextType tem
    // 1,1em. Encolhe para 88% e centraliza.
    return { x, y: y + h * 0.06, h: h * 0.88 };
  };

  useEffect(() => {
    const el = host.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = 0;
    let frame = 0;
    let landed = false;
    let then = performance.now();
    // The loop runs only while the section is on screen and the opening is still catching up with the scroll;
    // it sleeps once it has arrived and wakes on scroll or resize.
    let onScreen = false;
    let running = false;
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      then = performance.now();
      frame = requestAnimationFrame(tick);
    };
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      wake();
    });
    io.observe(el);

    function tick() {
      if (!onScreen) {
        running = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const b = el.getBoundingClientRect();
      const w = window.innerWidth;
      const h = window.innerHeight;
      const target = clamp(-b.top / Math.max(1, b.height - h), 0, 1);
      p = reduced || Math.abs(target - p) > 0.5 || Math.abs(target - p) < 0.0001 ? target : p + (target - p) * (1 - Math.exp(-dt * 7));
      const k = clamp(p / 0.88, 0, 1);

      // Where the circle sits in the line (the text never moves, only fades, so this is stable).
      const f = frameRef.current!.getBoundingClientRect();
      const d = dot.current!.getBoundingClientRect();
      const r0 = d.width / 2;
      const x0 = d.left - f.left + r0;
      const y0 = d.top - f.top + d.height / 2;
      // It drifts to the middle as it opens, and grows evenly to the eye: the same share bigger each step.
      const m = smooth(k);
      const x = x0 + (w / 2 - x0) * m;
      const y = y0 + (h / 2 - y0) * m;
      const rEnd = Math.hypot(w / 2, h / 2) + 2;
      const r = r0 * (rEnd / r0) ** (k * 0.75 + k * k * 0.25);
      layer.current!.style.clipPath = `circle(${r.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
      // How open the circle is (0 to 1), for whatever sits inside it to follow.
      layer.current!.style.setProperty("--iris-k", k.toFixed(3));
      const c = ringRef.current;
      if (c) {
        c.setAttribute("cx", x.toFixed(2));
        c.setAttribute("cy", y.toFixed(2));
        c.setAttribute("r", r.toFixed(2));
      }
      // A counter-zoom: what's inside eases back as the circle opens, about the circle's own centre, so it reads
      // as a window opening onto it rather than it being blown up.
      const img = photo.current!;
      img.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      img.style.transform = `scale(${(1.28 - 0.28 * (k * 0.6 + m * 0.4)).toFixed(4)})`;
      // The words fade as they're covered: the copy inside the circle first, then the rest.
      lines.current[0]!.style.opacity = (1 - clamp((k - 0.3) / 0.4, 0, 1)).toFixed(3);
      lines.current[1]!.style.opacity = (1 - clamp((k - 0.2) / 0.35, 0, 1)).toFixed(3);
      hintRef.current!.style.opacity = (1 - clamp(p / 0.05, 0, 1)).toFixed(3);

      if (!landed && p > 0.93) {
        landed = true;
        setArrived(true);
      } else if (landed && p < 0.88) {
        landed = false;
        setArrived(false);
      }
      // Arrived: the frame just drawn is final until the scroll moves again.
      if (p === target) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [text, slot]);

  // The line, drawn twice in the same place: `ink` on the ground, `inkInside` inside the circle.
  const line = (copy: number) => {
    const Tag = copy === 0 && heading ? "h1" : "p";
    return (
      <Tag
        ref={(el: HTMLElement | null) => {
          lines.current[copy] = el;
        }}
        aria-hidden={copy === 1 || undefined}
        className={s.line}
        style={{ color: copy === 0 ? ink : inkInside }}
      >
        {/* Digitando, as letras à mostra mudam a cada tecla: o leitor de tela
            lê a frase inteira daqui, e não o desenho. */}
        {digitando && copy === 0 && <span className={s.srOnly}>{text}</span>}
        <span
          className={digitando ? `${s.lineText} ${s.digitando}` : s.lineText}
          style={{ fontWeight: weight }}
          aria-hidden={(digitando && copy === 0) || undefined}
        >
          {words.map((word, i) => (
            <span key={i}>
              {i === slot && (
                <>
                  <span ref={copy === 0 ? dot : undefined} aria-hidden="true" className={s.dot} />{" "}
                </>
              )}
              <span className={s.word}>
                {digitando ? (
                  // Mesmo bloco da palavra, sem a subida: quem entra é cada letra.
                  // A letra por digitar fica invisível no lugar, e o layout (e a
                  // bolinha) não muda. A chave troca ao aparecer, para o fade rodar.
                  <span className={s.rise} style={{ animation: "none" }}>
                    {letrasDe[i].map((ch, k) => {
                      const n = inicio[i] + k;
                      const visivel = n < shown;
                      return (
                        <span
                          key={visivel ? `v${n}` : `o${n}`}
                          ref={(el) => {
                            letras.current[copy][n] = el;
                            if (visivel && el && !el.dataset.vista) {
                              el.dataset.vista = "1";
                              aparecer(el);
                            }
                          }}
                          className={visivel ? undefined : s.oculta}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                ) : (
                  <span className={s.rise} style={{ animationDelay: `${0.15 + i * 0.06}s` }}>
                    {word}
                  </span>
                )}
              </span>
              {i < words.length - 1 ? (
                digitando ? (
                  <span
                    ref={(el) => {
                      letras.current[copy][inicio[i] + letrasDe[i].length] = el;
                    }}
                    className={inicio[i] + letrasDe[i].length < shown ? undefined : s.oculta}
                  >
                    {" "}
                  </span>
                ) : (
                  " "
                )
              ) : null}
            </span>
          ))}
          {digitando && (
            <>
              {/* Erro em curso: por cima da próxima letra, sem ocupar espaço. */}
              <span
                ref={(el) => {
                  erros.current[copy] = el;
                }}
                className={s.erro}
              >
                {typo.join("")}
              </span>
              <CursorTexto
                medir={() => medir(copy)}
                versao={shown * 10 + typo.length}
                cor={typing?.cursorColor}
                piscada={typing?.cursorBlinkDuration}
              />
            </>
          )}
          {slot >= words.length && (
            <>
              {" "}
              <span ref={copy === 0 ? dot : undefined} aria-hidden="true" className={s.dot} />
            </>
          )}
        </span>
      </Tag>
    );
  };

  return (
    <section ref={host} id={id} className={`${s.host} ${className}`} style={{ height: `${(length + 1) * 100}svh`, background: ground }}>
      <div ref={frameRef} className={s.frame}>
        {line(0)}
        <div ref={layer} className={s.layer} style={{ clipPath: "circle(0px at 50% 50%)", background: inside }}>
          <div ref={photo} className={s.media}>
            {media ??
              (image && (
                /* eslint-disable-next-line @next/next/no-img-element -- sized and moved by hand */
                <img src={image.src} alt={image.alt} />
              ))}
          </div>
          {line(1)}
        </div>
        {ring && (
          <svg aria-hidden="true" className={s.ring}>
            <circle ref={ringRef} cx="50%" cy="50%" r="0" fill="none" stroke={ring} strokeWidth={2} />
          </svg>
        )}
        <p ref={hintRef} aria-hidden="true" className={s.hint} style={{ color: ink }}>
          {hint}
        </p>
        <div data-arrived={arrived} className={s.outro}>
          {children}
        </div>
      </div>
    </section>
  );
}

export default IrisScroll;
