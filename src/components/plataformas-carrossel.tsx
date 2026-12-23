"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import s from "./plataformas-carrossel.module.css";

/* Plataformas próprias em carrossel de cards, por decisão do dono: porte do
   Apple Card Carousel (@shadcnspace, carousel-08, 21st.dev). Medidas, tipo,
   hover e opções do Embla lidos do código publicado da demo:

   - card 280x460, 320x520 a partir de 640px, 370x600 a partir de 1024px;
     canto 16px, fio de 1px, imagem cobrindo o card inteiro;
   - categoria 14/16px e título 24/30px por cima da imagem, em branco;
   - círculo branco de 40px com a seta no canto de baixo; no hover o card
     cresce 2% e a seta gira 45° (300ms);
   - Embla com align "start" e dragFree; setas anterior/próxima abaixo, à
     direita.

   Diferenças deliberadas:
   - o card inteiro é o link para o site da plataforma (no original o card é
     uma div e o botão não leva a lugar nenhum); por isso o círculo da seta
     vira desenho, não um segundo botão dentro do link;
   - sem a categoria e o título por cima da imagem: as três imagens são
     telas de site com logo e manchete próprios exatamente onde o texto do
     original cai, e os dois textos se sobrepunham (verificado em screenshot,
     com e sem sombra). O nome e a chamada seguem no aria-label do link;
   - imagem ancorada no topo (object-position), para o cabeçalho de cada
     site, onde está a logo, não ser cortado; as imagens foram recortadas na
     proporção exata do card (370:600), sem a moldura do mockup de celular e
     sem elementos cortados ao meio na base (o botão do WhatsApp do ENIP):
     quem arredonda é o próprio card;
   - card no tamanho do original quando cabe, e nunca maior que a tela nem
     largo a ponto de o terceiro card ficar cortado; fileira centralizada,
     a pedido do dono;
   - as setas do carrossel somem quando não há para onde rolar (no desktop
     os três cards cabem inteiros e as duas ficariam desabilitadas). */

type Plataforma = {
  nome: string;
  chamada: string;
  imagem: string;
  href: string;
};

/* Versão no endereço das imagens: os arquivos foram regravados com o mesmo
   nome (recorte sem a moldura do mockup) e o navegador seguia mostrando a
   cópia antiga do cache. Ao trocar uma imagem, subir este número. */
const VERSAO_IMAGENS = 3;

const PLATAFORMAS: Plataforma[] = [
  {
    nome: "Empreenda Sim",
    chamada: "Cursos, comunidade e ferramentas para quem empreende.",
    imagem: "/midia/plataformas/empreenda-sim.webp",
    href: "https://empreendasim.com.br/",
  },
  {
    nome: "Jornal Portuário",
    chamada: "Notícias de transporte, comex e indústria.",
    imagem: "/midia/plataformas/jornal-portuario.webp",
    href: "https://jornalportuario.com.br/",
  },
  {
    nome: "Encontro Nacional Indústria Porto",
    chamada: "Onde indústria, logística e porto se conectam.",
    imagem: "/midia/plataformas/enip-2026.webp",
    href: "https://encontroindustriaporto.com.br/",
  },
];

export function PlataformasCarrossel() {
  const [emblaRef, api] = useEmblaCarousel({ align: "start", dragFree: true });
  const [podeVoltar, setPodeVoltar] = useState(false);
  const [podeAvancar, setPodeAvancar] = useState(false);

  const atualizar = useCallback(() => {
    if (!api) return;
    setPodeVoltar(api.canScrollPrev());
    setPodeAvancar(api.canScrollNext());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    // 1ª leitura no próximo quadro, não dentro do efeito (setState síncrono
    // em efeito dispara render em cascata — regra do lint do React)
    const primeiro = requestAnimationFrame(atualizar);
    api.on("select", atualizar);
    api.on("reInit", atualizar);
    api.on("scroll", atualizar);
    return () => {
      cancelAnimationFrame(primeiro);
      api.off("select", atualizar);
      api.off("reInit", atualizar);
      api.off("scroll", atualizar);
    };
  }, [api, atualizar]);

  const temSetas = podeVoltar || podeAvancar;

  return (
    <div
      className={s.carrossel}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Plataformas próprias WordCom"
      onKeyDownCapture={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); api?.scrollPrev(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); api?.scrollNext(); }
      }}
    >
      <div className={s.janela} ref={emblaRef}>
        <div className={s.trilho}>
          {PLATAFORMAS.map((p) => (
            <div className={s.item} key={p.href} role="group" aria-roledescription="slide">
              <a
                className={s.card}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${p.nome}: ${p.chamada} (abre o site em nova aba)`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={s.imagem}
                  src={`${p.imagem}?v=${VERSAO_IMAGENS}`}
                  alt=""
                  width={740}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <div className={s.rodape}>
                  <span className={s.seta} aria-hidden="true">
                    <ArrowUpRight />
                  </span>
                </div>
              </a>
            </div>
          ))}
        </div>
      </div>

      {temSetas ? (
        <div className={s.navegacao}>
          <button
            type="button"
            className={s.botaoNav}
            onClick={() => api?.scrollPrev()}
            disabled={!podeVoltar}
            aria-label="Plataforma anterior"
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className={s.botaoNav}
            onClick={() => api?.scrollNext()}
            disabled={!podeAvancar}
            aria-label="Próxima plataforma"
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
