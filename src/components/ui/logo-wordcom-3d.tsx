"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CONTORNOS_LOGO } from "./logo-wordcom-3d-dados";
import estilos from "./logo-wordcom-3d.module.css";

/* Logo 3D da WordCom: o polvo e o nome ficam no centro, e o anel de texto gira
   em volta deles. Porte do docs/identidade-nova/logo-wordcom-3d-giratorio.html.
   A geometria, o material, as luzes e o enquadramento são os mesmos do original.

   O que mudou para morar dentro do site:
   - three vem do npm, e não do CDN por importmap, que o Next não resolve
   - a cor é o laranja da paleta nova (#ff5f01); o HTML usava #FB5A02
   - prefers-reduced-motion: anel e balanço parados, desenha um quadro só
   - o laço dorme fora da tela e com a aba oculta, em vez de rodar para sempre
   - ao desmontar, libera a geometria, o material e o contexto WebGL */

type Props = {
  /** Cor da logo. */
  cor?: string;
  /** Espessura do 3D. */
  profundidade?: number;
  /** Ângulo do balanço em Y, em radianos. 0 deixa parado. */
  balanco?: number;
  /** Segundos para o anel de texto dar uma volta. */
  volta?: number;
  /** Arrastar para girar. */
  arrastavel?: boolean;
  className?: string;
};

// Origem do desenho e centro do anel, em px da imagem original.
const CX = 836;
const CY = 445;
const RX = 835;
const RY = 444;
const K = 1 / 400;

type Contorno = { furo: boolean; pontos: [number, number][] };
type Externo = { poly: [number, number][]; furos: [number, number][][]; anel: boolean };

function lerContornos(): Externo[] {
  const brutos: Contorno[] = CONTORNOS_LOGO.split("|").map((s) => {
    const [h, v] = s.split(":");
    const n = v.split(",").map(Number);
    let x = n[0];
    let y = n[1];
    const pontos: [number, number][] = [[x, y]];
    for (let i = 2; i < n.length; i += 2) {
      x += n[i];
      y += n[i + 1];
      pontos.push([x, y]);
    }
    return { furo: h === "1", pontos };
  });

  const dentro = (pt: [number, number], poly: [number, number][]) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i];
      const b = poly[j];
      if (a[1] > pt[1] !== b[1] > pt[1] && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  const distCentro = (poly: [number, number][]) => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of poly) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return Math.hypot((x0 + x1) / 4 - RX, (y0 + y1) / 4 - RY); // coords estão em px*2
  };

  const externos: Externo[] = brutos
    .filter((c) => !c.furo)
    .map((c) => ({ poly: c.pontos, furos: [], anel: distCentro(c.pontos) > 270 }));
  for (const c of brutos.filter((c) => c.furo)) {
    externos.find((o) => dentro(c.pontos[0], o.poly))?.furos.push(c.pontos);
  }
  return externos;
}

export function LogoWordcom3D({
  cor = "#ff5f01",
  profundidade = 0.16,
  balanco = 0.45,
  volta = 28,
  arrastavel = true,
  className,
}: Props) {
  const caixaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const caixa = caixaRef.current;
    if (!caixa) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cena = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    caixa.appendChild(renderer.domElement);

    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), metalness: 0.35, roughness: 0.38 });
    const geometrias: THREE.BufferGeometry[] = [];
    const V = (a: number, b: number, ox: number, oy: number) => new THREE.Vector2((a / 2 - ox) * K, -(b / 2 - oy) * K);

    const montar = (lista: Externo[], ox: number, oy: number) => {
      const shapes = lista.map((o) => {
        const s = new THREE.Shape(o.poly.map(([a, b]) => V(a, b, ox, oy)));
        for (const f of o.furos) s.holes.push(new THREE.Path(f.map(([a, b]) => V(a, b, ox, oy))));
        return s;
      });
      const BEV = 0.004;
      const geo = new THREE.ExtrudeGeometry(shapes, {
        depth: profundidade,
        bevelEnabled: true,
        bevelThickness: BEV,
        bevelSize: BEV,
        bevelOffset: -BEV,
        bevelSegments: 2,
        curveSegments: 1,
      });
      geo.translate(0, 0, -profundidade / 2);
      geometrias.push(geo);
      return new THREE.Mesh(geo, material);
    };

    const externos = lerContornos();
    const grupo = new THREE.Group();
    cena.add(grupo);
    // Centro: polvo + "wordcom" (fica parado).
    grupo.add(montar(externos.filter((o) => !o.anel), CX, CY));
    // Anel de texto, girando em torno do próprio centro.
    const anel = new THREE.Group();
    anel.position.set((RX - CX) * K, -(RY - CY) * K, 0);
    anel.add(montar(externos.filter((o) => o.anel), RX, RY));
    grupo.add(anel);

    cena.add(new THREE.AmbientLight(0xffffff, 0.55));
    const l1 = new THREE.DirectionalLight(0xffffff, 2.2);
    l1.position.set(2, 3, 4);
    const l2 = new THREE.DirectionalLight(0xffb27a, 1.2);
    l2.position.set(-3, -1, -2);
    const l3 = new THREE.DirectionalLight(0xffffff, 0.8);
    l3.position.set(-2, 1, 3);
    cena.add(l1, l2, l3);

    let controles: OrbitControls | null = null;
    let balancar = balanco > 0 && !quieto;
    const pararBalanco = () => { balancar = false; };
    if (arrastavel) {
      controles = new OrbitControls(camera, renderer.domElement);
      controles.enableDamping = true;
      controles.enablePan = false;
      controles.enableZoom = false;
      renderer.domElement.addEventListener("pointerdown", pararBalanco);
    }

    const desenhar = () => renderer.render(cena, camera);

    const ajustar = () => {
      const w = caixa.clientWidth || 600;
      const h = caixa.clientHeight || 400;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Enquadra a logo (~2.05 x 1.95 unidades) em qualquer proporção.
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const distAlt = ((1.95 / 2) * 1.12) / Math.tan(fov / 2);
      const distLar = ((2.05 / 2) * 1.12) / (Math.tan(fov / 2) * camera.aspect);
      camera.position.set(0, 0, Math.max(distAlt, distLar) + 0.1);
      camera.updateProjectionMatrix();
      if (!rodando) desenhar();
    };

    // O laço roda só com a logo na tela e a aba visível.
    let quadro = 0;
    let rodando = false;
    let naTela = false;
    let t = 0;
    let antes = performance.now();
    const passo = () => {
      const agora = performance.now();
      t += Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      anel.rotation.z = -t * ((Math.PI * 2) / volta); // sentido horário
      if (balancar) grupo.rotation.y = Math.sin(t / 1.4) * balanco;
      controles?.update();
      desenhar();
      quadro = requestAnimationFrame(passo);
    };
    const avaliar = () => {
      const deveRodar = naTela && !document.hidden;
      if (deveRodar && !rodando) {
        rodando = true;
        antes = performance.now();
        quadro = requestAnimationFrame(passo);
      } else if (!deveRodar && rodando) {
        rodando = false;
        cancelAnimationFrame(quadro);
      }
    };

    const ro = new ResizeObserver(ajustar);
    ro.observe(caixa);
    ajustar();

    let io: IntersectionObserver | null = null;
    if (quieto) {
      // Sem movimento automático: um quadro, e o arraste redesenha.
      controles?.addEventListener("change", desenhar);
      desenhar();
    } else {
      io = new IntersectionObserver(([e]) => {
        naTela = e.isIntersecting;
        avaliar();
      });
      io.observe(caixa);
      document.addEventListener("visibilitychange", avaliar);
    }

    return () => {
      cancelAnimationFrame(quadro);
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", avaliar);
      renderer.domElement.removeEventListener("pointerdown", pararBalanco);
      controles?.dispose();
      geometrias.forEach((g) => g.dispose());
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [cor, profundidade, balanco, volta, arrastavel]);

  return <div ref={caixaRef} className={className ? `${estilos.caixa} ${className}` : estilos.caixa} role="img" aria-label="Logo da WordCom" />;
}

export default LogoWordcom3D;
