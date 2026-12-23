"use client";

import * as React from "react";
import s from "./pushpin-tear-footer.module.css";

/* Pushpin Tear Footer (21st.dev), integrado ao projeto.

   O que é igual ao original: a folha rasgada a partir do alfinete, a crista
   serrilhada com a borda de fibra branca, as seis abas que se enrolam e fazem
   sombra, a granulação do papel, o alfinete brilhante (cabeça, pescoço, aba e
   agulha), a montagem ao entrar na tela (o conteúdo assenta, o alfinete cai e
   espeta, a folha rasga do alfinete para fora), as abas que se levantam perto
   do ponteiro, a inclinação do alfinete e o clique no alfinete, que rasga uma
   borda nova. Os números do rasgo (makeTear, easeTear, as fases) são os do
   original.

   O que mudou para caber o conteúdo do footer da WordCom:
   - o original posiciona poucos itens fixos em % da altura (e-mail,
     newsletter, relógio, duas colunas curtas). O footer da WordCom tem muito
     mais (selos, duas listas, contato, cinco documentos, cidades), então o
     conteúdo da folha vem como `children`, em fluxo, com a altura que tiver.
     O rasgo começa logo abaixo dele: a coordenada de altura do original
     (0 a 1) vira px a partir do fim do conteúdo (`ancora`), na escala ESCALA
   - o que vai impresso no papel (marca, dois links laterais e a linha de
     baixo) também vem por props, nas mesmas posições relativas do original
   - CSS num CSS Module, e não numa string em <style>; hovers só com mouse
   - texto em gradiente do original (o nome sobre a marca) saiu: cor sólida */

// #region rasgo (do original)
type Flap = { at: number; span: number; len: number; skew: number; dir: number; jag: number[] };
type Tear = { ys: number[]; rim: number[]; lag: number[]; flaps: Flap[] };

const RIDGE_N = 84;
/** Começo fora da tela: a crista nasce abaixo da borda, e a folha está inteira. */
const START = 1.06;
const FLAPS = 6;

const clamp01 = (v: number) => (Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0);

/** mulberry32: pequeno e com semente; a mesma semente dá o mesmo rasgo. */
function rng(seed: number) {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 0) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Posições x da crista, iguais para toda semente, para um rasgo virar outro. */
const XS: number[] = (() => {
  const r = rng(911);
  const out: number[] = [];
  for (let i = 0; i < RIDGE_N; i++) {
    const u = i / (RIDGE_N - 1);
    const j = i > 0 && i < RIDGE_N - 1 ? (r() - 0.5) * (0.8 / RIDGE_N) : 0;
    out.push(-0.02 + u * 1.04 + j);
  }
  return out;
})();

/** O mais alto que a crista pode subir em x, para nunca cruzar o conteúdo. */
function ridgeFloor(x: number) {
  const d = Math.abs(x - 0.5);
  if (d < 0.13) return 0.39;
  if (d < 0.25) return 0.43;
  return 0.5;
}

function makeTear(seed: number, n = RIDGE_N): Tear {
  const r = rng(seed);
  const ph = [r() * 6.283, r() * 6.283, r() * 6.283];
  const ys: number[] = [];
  const rim: number[] = [];
  const lag: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = XS[Math.min(i, XS.length - 1)];
    const d = Math.min(1, Math.abs(x - 0.5) * 2);
    const base = 0.43 + 0.3 * Math.pow(d, 1.35);
    const wander =
      (0.022 * Math.sin(x * 7 + ph[0]) + 0.016 * Math.sin(x * 13 + ph[1]) + 0.01 * Math.sin(x * 29 + ph[2])) *
      (0.45 + 0.55 * d);
    const spike = r() < 0.16 ? 2.3 : 1;
    const jag = (r() - 0.5) * 0.022 * spike;
    ys.push(Math.min(0.8, Math.max(ridgeFloor(x), base + wander + jag)));
    rim.push(1.2 + r() * 3.6);
    lag.push(Math.min(0.48, d * 0.4 + 0.04 + 0.03 * Math.sin(x * 23 + ph[1]) + r() * 0.012));
  }
  const slots = [0.05, 0.19, 0.33, 0.67, 0.81, 0.95];
  const up = r() < 0.5 ? [2, 4] : [1, 3];
  const flaps: Flap[] = slots.map((slot, k) => {
    const x = slot + (r() - 0.5) * 0.05;
    const span = 3 + Math.floor(r() * 5);
    const at = Math.max(0, Math.min(n - 1 - span, Math.round(x * (n - 1))));
    const dir = up.includes(k) ? -1 : 1;
    const outer = k === 0 || k === slots.length - 1;
    const len = dir < 0 ? 0.022 + r() * 0.022 : outer ? 0.085 + r() * 0.04 : 0.045 + r() * 0.05;
    return { at, span, len, skew: (r() - 0.5) * 1.1, dir, jag: [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5] };
  });
  return { ys, rim, lag, flaps };
}

/** Saída com um leve passo além: o papel rasga um tico a mais e assenta. */
function easeTear(t: number) {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  const c1 = 0.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const introYs = (tear: Tear, t: number) => tear.ys.map((y, i) => START + (y - START) * easeTear((t - tear.lag[i]) / 0.5));

const morphYs = (from: number[], to: Tear, t: number) =>
  to.ys.map((y, i) => {
    const a = from[i] ?? y;
    return a + (y - a) * easeInOut((t - to.lag[i] * 0.6) / 0.6);
  });

const flapOpen = (tear: Tear, f: Flap, t: number) => easeTear((t - tear.lag[f.at] - 0.18) / 0.32);

/** Aba: o trecho da crista de onde pende e duas bordas serrilhadas até a ponta.
    `py` converte a altura do original (0 a 1) em px; `unit` é o px de 1 unidade. */
function flapPoly(ys: number[], f: Flap, W: number, py: (y: number) => number, unit: number, open: number) {
  const b = Math.min(ys.length - 1, f.at + f.span);
  const top: number[][] = [];
  for (let k = f.at; k <= b; k++) top.push([XS[k] * W, py(ys[k])]);
  const A = top[0];
  const B = top[top.length - 1];
  const mx = (A[0] + B[0]) / 2;
  const my = (A[1] + B[1]) / 2;
  const L = f.len * unit * Math.max(0, open);
  const tip = [mx + f.skew * L, my + f.dir * L];
  const side = (P: number[], Q: number[], j0: number, j1: number) => {
    const dx = Q[0] - P[0];
    const dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    return [
      [P[0] + dx / 3 + nx * j0 * 0.22 * L, P[1] + dy / 3 + ny * j0 * 0.22 * L],
      [P[0] + (dx * 2) / 3 + nx * j1 * 0.22 * L, P[1] + (dy * 2) / 3 + ny * j1 * 0.22 * L],
    ];
  };
  return [...top, ...side(B, tip, f.jag[0], f.jag[1]), tip, ...side(tip, A, f.jag[2], f.jag[3])];
}

const n1 = (v: number) => Math.round(v * 10) / 10;
const polyD = (pts: number[][]) => (pts.length ? "M" + pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L") + "Z" : "");

/** A folha: tudo acima da crista, erguida `off` px por ponto (a borda de fibra). */
function sheetD(ys: number[], W: number, py: (y: number) => number, off?: number[]) {
  let d = "M-20 -20L" + (W + 20) + " -20";
  for (let i = ys.length - 1; i >= 0; i--) d += "L" + n1(XS[i] * W) + " " + n1(py(ys[i]) - (off ? off[i] : 0));
  return d + "Z";
}

/** Mistura duas cores #rrggbb. */
function mixHex(a: string, b: string, t: number) {
  const p = (h: string) => {
    const v = h.replace("#", "");
    const f = v.length === 3 ? v.split("").map((c) => c + c).join("") : v.padEnd(6, "0").slice(0, 6);
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) || 0);
  };
  const x = p(a);
  const y = p(b);
  const k = clamp01(t);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("");
}
// #endregion

/* Onde a altura do original (0 a 1) cai em px: o 0,35 do original fica no fim
   do conteúdo da folha (`ancora`), e cada unidade vale ESCALA px. Com 844px,
   a faixa do rasgo (0,35 a 0,80) mede 380px. A crista nunca sobe acima de
   0,39, então nunca cruza o conteúdo. */
const ORIGEM = 0.35;
const ESCALA = 844;
/* Celular (folha com até 780px): a mesma crista numa escala menor, para o
   papel não ocupar a tela inteira; as abas ficam ainda mais curtas, porque a
   marca ocupa quase toda a largura e uma aba longa cairia sobre ela. As
   posições no papel (alfinete, marca, laterais, fundo) vêm de variáveis de
   CSS que mudam com `data-tamanho`. */
const ESCALA_CELULAR = 500;
const ABA_CELULAR = 0.7;
const LIMITE_CELULAR = 780;

/** O alfinete: cabeça abaulada, pescoço, aba e agulha de aço. Sombreado a partir de `base`. */
function Pin({ base, id }: { base: string; id: string }) {
  const hi = mixHex(base, "#ffffff", 0.62);
  const mid = base;
  const lo = mixHex(base, "#000000", 0.42);
  const deep = mixHex(base, "#000000", 0.66);
  const side = (gid: string) => (
    <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor={lo} />
      <stop offset=".24" stopColor={mid} />
      <stop offset=".4" stopColor={hi} />
      <stop offset=".58" stopColor={mid} />
      <stop offset="1" stopColor={deep} />
    </linearGradient>
  );
  return (
    <svg viewBox="0 0 100 200" className={s.pinSvg} aria-hidden="true">
      <defs>
        {side(id + "s")}
        <radialGradient id={id + "t"} cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor={hi} />
          <stop offset=".55" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
        <linearGradient id={id + "n"} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5b616b" />
          <stop offset=".4" stopColor="#f4f5f7" />
          <stop offset=".7" stopColor="#a3a9b2" />
          <stop offset="1" stopColor="#4a4f57" />
        </linearGradient>
        <filter id={id + "b"} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      <path d="M48.3 112h3.4l-.7 76-1 4-1-4z" fill={"url(#" + id + "n)"} />
      <ellipse cx="50" cy="191.5" rx="3.2" ry="1.1" fill="#000000" opacity=".35" />
      <path d="M28 103v6.5a22 7 0 0 0 44 0V103z" fill={"url(#" + id + "s)"} />
      <ellipse cx="50" cy="103" rx="22" ry="7" fill={"url(#" + id + "t)"} />
      <path
        d="M41.5 38c1.6 16 4.6 26 3 36-1.8 10-13 19-14.6 29h40.2c-1.6-10-12.8-19-14.6-29-1.6-10 1.4-20 3-36z"
        fill={"url(#" + id + "s)"}
      />
      <path d="M16 22v14a34 13 0 0 0 68 0V22z" fill={"url(#" + id + "s)"} />
      <ellipse cx="50" cy="22" rx="34" ry="13" fill={"url(#" + id + "t)"} />
      <ellipse cx="50" cy="22" rx="33" ry="12.3" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".8" />
      <ellipse cx="37" cy="17.5" rx="12" ry="4" fill="#fff" opacity=".7" filter={"url(#" + id + "b)"} />
      <path
        d="M22 38c4 4.5 9.5 6.4 15 7"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        filter={"url(#" + id + "b)"}
      />
      <path d="M45 50c.8 8 1.6 14 .8 22" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* Ladrilho da granulação: gerado uma vez por página, no navegador. */
let granulacao = "";
function lerGranulacao() {
  if (granulacao) return granulacao;
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d");
  if (!g) return "";
  const img = g.createImageData(160, 160);
  const r = rng(42);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() < 0.5 ? 0 : 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.floor(r() * 46);
  }
  g.putImageData(img, 0, 0);
  granulacao = c.toDataURL();
  return granulacao;
}
const semAviso = () => () => {};

type Estado = {
  W: number;
  H: number;
  A: number;
  U: number;
  aba: number;
  tear: Tear;
  prev: Tear | null;
  from: number[];
  ys: number[];
  mode: "wait" | "intro" | "morph" | "rest";
  t0: number;
  dur: number;
  raf: number;
  px: number;
  py: number;
  lift: number[];
  still: boolean;
  busy: boolean;
  seed: number;
};

const criarEstado = (seed: number): Estado => ({
  W: 0,
  H: 0,
  A: 0,
  U: ESCALA,
  aba: ESCALA,
  tear: makeTear(seed),
  prev: null,
  from: [],
  ys: [],
  mode: "wait",
  t0: 0,
  dur: 1,
  raf: 0,
  px: -1e4,
  py: -1e4,
  lift: new Array(FLAPS).fill(0),
  still: false,
  busy: false,
  seed,
});

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => setReduced(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);
  return reduced;
}

export type PushpinTearFooterProps = {
  /** Conteúdo da folha, em fluxo. O rasgo começa logo abaixo dele. */
  children: React.ReactNode;
  /** Linha pequena acima da marca, impressa no papel. */
  nome?: React.ReactNode;
  /** A marca grande impressa no papel. */
  marca: React.ReactNode;
  /** Dois itens dos lados da marca, no papel. `null` deixa o lado vazio. */
  laterais?: [React.ReactNode, React.ReactNode];
  /** A linha de baixo, no papel. */
  rodape?: React.ReactNode;
  /** Cor da folha, do papel, do texto em cada um e do alfinete. */
  sheet?: string;
  paper?: string;
  sheetInk?: string;
  paperInk?: string;
  pin?: string;
  seed?: number;
  className?: string;
  "aria-label"?: string;
};

export function PushpinTearFooter({
  children,
  nome,
  marca,
  laterais,
  rodape,
  sheet = "#000000",
  paper = "#ff5f01",
  sheetInk = "#eeeeee",
  paperInk = "#000000",
  pin = "#eeeeee",
  seed = 7,
  className = "",
  "aria-label": rotulo,
}: PushpinTearFooterProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = React.useRef<HTMLElement>(null);
  const conteudoRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const sheetRef = React.useRef<SVGPathElement>(null);
  const rimRef = React.useRef<SVGPathElement>(null);
  const flapRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const gradRefs = React.useRef<(SVGLinearGradientElement | null)[]>([]);
  const pinRef = React.useRef<HTMLButtonElement>(null);
  const timers = React.useRef<number[]>([]);

  const still = useReducedMotion();
  const [stage, setStage] = React.useState(0);
  const [hit, setHit] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [pinState, setPinState] = React.useState<"idle" | "lift" | "stab">("idle");
  const grain = React.useSyncExternalStore(semAviso, lerGranulacao, () => "");
  const [ancora, setAncora] = React.useState(0);
  const [celular, setCelular] = React.useState(false);

  // Estado do desenho: vive fora do React (num ref) e é lido a cada quadro.
  // Só é tocado em efeitos e eventos, nunca durante a renderização.
  const estadoRef = React.useRef<Estado | null>(null);
  const est = React.useCallback(() => (estadoRef.current ??= criarEstado(seed)), [seed]);
  React.useEffect(() => {
    est().still = still;
  }, [est, still]);

  // O laço de quadros chama a versão mais recente de `frame` por este ref.
  const frameRef = React.useRef<(now: number) => void>(() => {});
  const agendar = React.useCallback(() => requestAnimationFrame((now) => frameRef.current(now)), []);

  const later = React.useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  // ---- desenho ----------------------------------------------------------------
  React.useLayoutEffect(() => {
    frameRef.current = (now: number) => {
      const st = est();
      st.raf = 0;
      const { W, H, tear } = st;
      if (!W || !H) return;
      const py = (y: number) => st.A + (y - ORIGEM) * st.U;
      let busy = false;
      let ys: number[];
      const open = new Array(FLAPS).fill(1);
      const openOld = new Array(FLAPS).fill(0);
      if (st.mode === "wait") {
        ys = tear.ys.map(() => START);
        open.fill(0);
      } else if (st.mode === "intro") {
        const p = (now - st.t0) / st.dur;
        ys = introYs(tear, Math.min(1, p));
        tear.flaps.forEach((f, k) => (open[k] = flapOpen(tear, f, Math.min(1, p))));
        if (p >= 1) st.mode = "rest";
        else busy = true;
      } else if (st.mode === "morph") {
        const p = (now - st.t0) / st.dur;
        ys = morphYs(st.from, tear, Math.min(1, p));
        open.fill(easeTear((p - 0.5) / 0.5));
        openOld.fill(1 - easeInOut(p / 0.35));
        if (p >= 1) st.mode = "rest";
        else busy = true;
      } else ys = tear.ys;
      st.ys = ys;

      // as abas se levantam perto do ponteiro
      tear.flaps.forEach((f, k) => {
        const b = Math.min(ys.length - 1, f.at + f.span);
        const mx = ((XS[f.at] + XS[b]) / 2) * W;
        const my = (py(ys[f.at]) + py(ys[b])) / 2;
        const target = st.still ? 0 : clamp01(1 - Math.hypot(st.px - mx, st.py - my) / (0.2 * Math.max(W, 520)));
        st.lift[k] += (target - st.lift[k]) * 0.14;
        if (Math.abs(target - st.lift[k]) > 0.003) busy = true;
        open[k] *= 1 + 0.32 * st.lift[k];
      });

      sheetRef.current?.setAttribute("d", sheetD(ys, W, py, tear.rim));
      rimRef.current?.setAttribute("d", sheetD(ys, W, py));
      const draw = (k: number, f: Flap | undefined, o: number) => {
        const el = flapRefs.current[k];
        const g = gradRefs.current[k];
        if (!el || !g) return;
        if (!f || o < 0.01) return el.setAttribute("d", "");
        const pts = flapPoly(ys, f, W, py, st.aba, o);
        el.setAttribute("d", polyD(pts));
        const b = Math.min(ys.length - 1, f.at + f.span);
        const tip = pts[f.span + 3];
        g.setAttribute("x1", String(((XS[f.at] + XS[b]) / 2) * W));
        g.setAttribute("y1", String((py(ys[f.at]) + py(ys[b])) / 2));
        g.setAttribute("x2", String(tip[0]));
        g.setAttribute("y2", String(tip[1]));
      };
      for (let k = 0; k < FLAPS; k++) {
        draw(k, tear.flaps[k], open[k]);
        draw(FLAPS + k, st.prev?.flaps[k], openOld[k]);
      }
      if (busy) st.raf = agendar();
    };
  });

  const kick = React.useCallback(() => {
    const st = est();
    if (!st.raf) st.raf = agendar();
  }, [est, agendar]);

  // Tamanho: a folha inteira e o fim do conteúdo (a âncora do rasgo).
  React.useEffect(() => {
    const el = rootRef.current;
    const conteudo = conteudoRef.current;
    if (!el || !conteudo) return;
    const st = est();
    const ro = new ResizeObserver(() => {
      st.W = el.clientWidth;
      st.H = el.clientHeight;
      st.A = conteudo.offsetTop + conteudo.offsetHeight;
      const ehCelular = st.W <= LIMITE_CELULAR;
      st.U = ehCelular ? ESCALA_CELULAR : ESCALA;
      st.aba = ehCelular ? ESCALA_CELULAR * ABA_CELULAR : ESCALA;
      setAncora(st.A);
      setCelular(ehCelular);
      const svg = svgRef.current;
      if (svg) {
        svg.setAttribute("width", String(st.W));
        svg.setAttribute("height", String(st.H));
        svg.setAttribute("viewBox", "0 0 " + st.W + " " + st.H);
      }
      kick();
    });
    ro.observe(el);
    ro.observe(conteudo);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [est, kick]);

  // Entrou na tela?
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.22 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // A abertura: conteúdo, alfinete, rasgo.
  React.useEffect(() => {
    if (!visible || stage > 0) return;
    const st = est();
    if (still) {
      later(() => {
        setStage(3);
        st.mode = "rest";
        kick();
      }, 0);
      return;
    }
    later(() => setStage(1), 0);
    later(() => setStage(2), 640);
    later(() => {
      setHit(true);
      setStage(3);
      st.mode = "intro";
      st.t0 = performance.now();
      st.dur = 1550;
      kick();
    }, 1140);
    later(() => setHit(false), 1480);
  }, [visible, stage, still, est, kick, later]);

  React.useEffect(() => {
    const lista = timers.current;
    return () => lista.forEach((id) => clearTimeout(id));
  }, []);

  // ---- ações ----------------------------------------------------------------
  const onPointerMove = (e: React.PointerEvent) => {
    const el = rootRef.current;
    const st = est();
    if (!el || st.still) return;
    const r = el.getBoundingClientRect();
    st.px = e.clientX - r.left;
    st.py = e.clientY - r.top;
    const tilt = Math.max(-9, Math.min(9, (st.px / r.width - 0.5) * 18));
    pinRef.current?.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
    kick();
  };
  const onPointerLeave = () => {
    const st = est();
    st.px = st.py = -1e4;
    pinRef.current?.style.setProperty("--tilt", "0deg");
    kick();
  };

  const repin = () => {
    const st = est();
    if (st.busy || stage < 3) return;
    const next = st.seed + 1;
    const swap = () => {
      st.seed = next;
      st.prev = st.tear;
      st.from = st.ys.length ? st.ys : st.tear.ys;
      st.tear = makeTear(next);
    };
    if (still) {
      swap();
      st.prev = null;
      st.mode = "rest";
      kick();
      return;
    }
    st.busy = true;
    setPinState("lift");
    later(() => {
      swap();
      st.mode = "morph";
      st.t0 = performance.now();
      st.dur = 1150;
      kick();
    }, 300);
    later(() => setPinState("stab"), 1280);
    later(() => {
      setPinState("idle");
      st.busy = false;
    }, 1720);
  };

  // ---- cores ----------------------------------------------------------------
  // As abas são o verso da folha: papel claro.
  const flapBase = "#f4f4f2";
  const vars = {
    "--tpf-sheet": sheet,
    "--tpf-paper": paper,
    "--tpf-on-sheet": sheetInk,
    "--tpf-on-paper": paperInk,
    "--tpf-rim": mixHex(flapBase, "#ffffff", 0.6),
    "--tpf-a": ancora + "px",
    "--tpf-u": (celular ? ESCALA_CELULAR : ESCALA) + "px",
    minHeight: "calc(var(--tpf-a) + var(--tpf-fundo) * var(--tpf-u))",
  } as React.CSSProperties;

  /** Posição vertical no papel, na altura do original (0 a 1), lida da
      variável --tpf-y-<nome> (o CSS a muda no celular). */
  const em = (nome: string) => ({ top: `calc(var(--tpf-a) + (var(--tpf-y-${nome}) - ${ORIGEM}) * var(--tpf-u))` });
  const H = (i: number) => ({ "--i": i }) as React.CSSProperties;

  const cls = [s.tpf, stage >= 1 && s.s1, stage >= 2 && s.s2, stage >= 3 && s.s3, hit && s.isHit, className]
    .filter(Boolean)
    .join(" ");

  return (
    <footer ref={rootRef} className={cls} style={vars} data-tamanho={celular ? "celular" : "desktop"} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} aria-label={rotulo}>
      <svg ref={svgRef} className={s.stage} aria-hidden="true">
        <defs>
          <radialGradient id={uid + "v"} cx=".5" cy=".78" r=".75">
            <stop offset=".45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity=".1" />
          </radialGradient>
          <linearGradient id={uid + "l"} x1="0" y1="0" x2=".35" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".06" />
            <stop offset=".55" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity=".12" />
          </linearGradient>
          {grain && (
            <pattern id={uid + "g"} width="160" height="160" patternUnits="userSpaceOnUse">
              <image href={grain} width="160" height="160" />
            </pattern>
          )}
          <filter id={uid + "d"} x="-5%" y="-5%" width="110%" height="120%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#000000" floodOpacity=".35" />
          </filter>
          <filter id={uid + "f"} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="-2" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity=".3" />
          </filter>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <linearGradient
              key={k}
              id={uid + "fg" + k}
              ref={(el) => {
                gradRefs.current[k] = el;
              }}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor={mixHex(flapBase, "#1c1c1c", 0.34)} />
              <stop offset=".5" stopColor={mixHex(flapBase, "#1c1c1c", 0.08)} />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
          ))}
          <path id={uid + "s"} ref={sheetRef} />
        </defs>
        <rect className={s.paperFill} width="100%" height="100%" />
        <rect width="100%" height="100%" fill={"url(#" + uid + "v)"} style={{ mixBlendMode: "multiply" }} />
        {grain && <rect width="100%" height="100%" fill={"url(#" + uid + "g)"} opacity=".32" />}
        <g className={s.sheetG} filter={"url(#" + uid + "d)"}>
          <path ref={rimRef} className={s.rimFill} />
          <use href={"#" + uid + "s"} className={s.sheetFill} />
        </g>
        <use href={"#" + uid + "s"} fill={"url(#" + uid + "l)"} />
        {grain && <use href={"#" + uid + "s"} fill={"url(#" + uid + "g)"} opacity=".5" />}
        <g filter={"url(#" + uid + "f)"}>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <path
              key={k}
              ref={(el) => {
                flapRefs.current[k] = el;
              }}
              fill={"url(#" + uid + "fg" + k + ")"}
            />
          ))}
        </g>
      </svg>

      {/* ---- na folha ---- */}
      <div ref={conteudoRef} className={`${s.conteudo} ${s.h}`} style={H(0)}>
        {children}
      </div>

      {/* ---- o alfinete ---- */}
      <button
        ref={pinRef}
        type="button"
        className={s.pin}
        style={em("pin")}
        data-pin={pinState}
        onClick={repin}
        aria-label="Puxar o alfinete e rasgar uma borda nova"
        title="Puxar o alfinete"
      >
        <span className={s.shadow} aria-hidden="true" />
        <span className={s.tilt}>
          <span className={s.drop}>
            <span className={s.body}>
              <Pin base={pin} id={uid + "p"} />
            </span>
          </span>
        </span>
      </button>

      {/* ---- impresso no papel ---- */}
      <div className={`${s.z} ${s.brand} ${s.ink}`} style={em("brand")}>
        {nome && (
          <div className={`${s.eye} ${s.p}`} style={H(0)}>
            {nome}
          </div>
        )}
        <div className={s.word}>
          <span>{marca}</span>
        </div>
      </div>

      {laterais?.map((item, i) => item != null && (
        <div
          key={i}
          className={`${s.z} ${s.side} ${s.ink} ${s.p}`}
          style={{ ...em("side"), ...H(1 + i), left: `var(--tpf-x-${i})` }}
        >
          {item}
        </div>
      ))}

      {rodape && (
        <div className={`${s.z} ${s.foot} ${s.ink} ${s.p}`} style={H(3)}>
          {rodape}
        </div>
      )}
    </footer>
  );
}

export default PushpinTearFooter;
