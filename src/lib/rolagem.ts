import type Lenis from "lenis";

/* Rolagem até uma seção, usada pela navbar.

   O site roda com o Lenis (rolagem suave, ver parallax-scrolling.tsx). Antes,
   o clique na navbar caía na rolagem suave nativa do navegador
   (`scroll-behavior: smooth`), que na home — longa, com a Hero de 3 telas e
   seções presas — demorava para chegar e ainda brigava com o Lenis. Agora o
   clique usa o próprio Lenis com uma duração curta e fixa: a mesma sensação
   de suavidade, chegando em menos de 1 segundo de qualquer ponto. */

let lenisAtual: Lenis | null = null;

export function registrarLenis(lenis: Lenis | null) {
  lenisAtual = lenis;
}

// easeOutExpo: arranca rápido e assenta devagar no destino
const assentar = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function rolarAte(alvo: HTMLElement) {
  // respeita o scroll-margin-top da seção (folga para a barra fixa)
  const margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
  if (lenisAtual) {
    const distancia = Math.abs(alvo.getBoundingClientRect().top - margem);
    // 0,6s para perto, até 0,9s para o outro extremo da página
    const duracao = Math.min(0.9, 0.6 + distancia / 20000);
    lenisAtual.scrollTo(alvo, { offset: -margem, duration: duracao, easing: assentar });
    return;
  }
  // sem Lenis (movimento reduzido): salto direto, sem animação
  window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY - margem, behavior: "auto" });
}
