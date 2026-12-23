"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { registrarLenis } from "@/lib/rolagem";
import "./parallax-scrolling.module.css";

/* Comportamento do Parallax Layers (Osmo, via 21st.dev), sem o conteúdo do
   demo: o dono quis só o efeito, sem as imagens, o título "Parallax" e o
   ícone. O efeito é o mesmo do original: uma timeline do GSAP presa à
   rolagem (scrub 0) que desloca cada camada em yPercent, ease "none", todas
   ao mesmo tempo, e o Lenis (rolagem suave) rodando no gsap.ticker.

   Em vez de montar a própria seção, ele age sobre um alvo da página: `alvo`
   é o seletor do gatilho, e as camadas são os descendentes com
   data-parallax-layer="1" a "4" (as mesmas quatro do original: 70, 55, 40 e
   10 yPercent). Não renderiza nada.

   O que mudou, e por quê:
   - `lenis` no lugar de `@studio-freight/lenis`: é o mesmo pacote, renomeado
     pelos autores; o nome antigo está descontinuado
   - a limpeza mata só a timeline deste componente (o original matava todos os
     ScrollTriggers da página) e tira do ticker a função do Lenis
   - prefers-reduced-motion: sem parallax e sem Lenis (rolagem nativa)
   - allowNestedScroll: o Lenis captura a roda do mouse na página inteira; sem
     isso, painéis com rolagem própria (menu, cookies) rolariam a página */

const CAMADAS = [
  { layer: "1", yPercent: 70 },
  { layer: "2", yPercent: 55 },
  { layer: "3", yPercent: 40 },
  { layer: "4", yPercent: 10 },
];

type Props = {
  /** Seletor do elemento que dispara o efeito. */
  alvo: string;
  /** Início e fim no formato do ScrollTrigger ("elemento tela"). */
  start?: string;
  end?: string;
};

export function ParallaxComponent({ alvo, start = "0% 0%", end = "100% 0%" }: Props) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const triggerElement = document.querySelector(alvo);
    let tl: gsap.core.Timeline | undefined;

    if (triggerElement) {
      tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerElement,
          start,
          end,
          scrub: 0,
        },
      });

      CAMADAS.forEach((layerObj, idx) => {
        const alvos = triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`);
        if (!alvos.length) return;
        tl!.to(alvos, { yPercent: layerObj.yPercent, ease: "none" }, idx === 0 ? undefined : "<");
      });
    }

    const lenis = new Lenis({ allowNestedScroll: true });
    registrarLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      tl?.scrollTrigger?.kill();
      tl?.kill();
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      registrarLenis(null);
      lenis.destroy();
    };
  }, [alvo, start, end]);

  return null;
}

export default ParallaxComponent;
