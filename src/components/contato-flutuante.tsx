"use client";

import { useEffect, useRef, useState } from "react";
import { Minimize2 } from "lucide-react";
import { FormularioContato } from "@/components/formulario-contato";
import s from "./contato-flutuante.module.css";

/* Atalhos de contato flutuantes (pedido do dono).

   - Um botão só, com o polvo da marca, no canto inferior direito (onde o
     WhatsApp já ficava). Clicar abre, para a esquerda, os dois atalhos:
     WhatsApp e formulário. Clicar de novo, Esc ou um toque fora fecha.
   - O polvo fica escondido na Hero e aparece quando ela sai da tela
     (pedido do dono). Voltar para a Hero esconde de novo e fecha o leque.
   - O formulário abre num painel de tamanho médio acima do botão, com os
     mesmos campos da seção de contato. Não é modal: não escurece nem trava
     a página (piso do projeto: modal só para tarefa que exige foco
     protegido). "Minimizar" fecha o painel; o formulário continua montado,
     então o que a pessoa já digitou não se perde. */
export function ContatoFlutuante({ whatsapp }: { whatsapp: string }) {
  const [foraDaHero, setForaDaHero] = useState(false);
  const [leque, setLeque] = useState(false);
  const [painel, setPainel] = useState(false);
  const grupo = useRef<HTMLDivElement>(null);
  const polvo = useRef<HTMLButtonElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const devolverFoco = useRef(false);

  useEffect(() => {
    const hero = document.getElementById("inicio");
    if (!hero) {
      const t = setTimeout(() => setForaDaHero(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(([e]) => {
      setForaDaHero(!e.isIntersecting);
      if (e.isIntersecting) setLeque(false);
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  // leque aberto: Esc ou toque fora fecha
  useEffect(() => {
    if (!leque) return;
    const fora = (e: PointerEvent) => {
      if (!grupo.current?.contains(e.target as Node)) setLeque(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLeque(false);
        polvo.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [leque]);

  // painel: ao abrir, foco no título (não no 1º campo: no celular abriria o
  // teclado sem a pessoa pedir); ao minimizar, volta para o polvo — depois do
  // render, quando nada em volta está mais inert
  useEffect(() => {
    if (painel) titulo.current?.focus({ preventScroll: true });
    else if (devolverFoco.current) {
      devolverFoco.current = false;
      polvo.current?.focus({ preventScroll: true });
    }
  }, [painel]);

  const minimizar = () => {
    devolverFoco.current = true;
    setPainel(false);
  };

  return (
    <>
      <div
        ref={grupo}
        className={s.grupo}
        data-aberto={leque || undefined}
        data-visivel={foraDaHero || undefined}
        inert={!foraDaHero}
      >
        <div className={s.atalhos} id="atalhos-contato" inert={!leque}>
          <button
            type="button"
            className={`${s.atalho} ${s.formulario}`}
            data-rotulo="Formulário"
            aria-label="Abrir formulário de contato"
            aria-controls="contato-flutuante"
            aria-expanded={painel}
            onClick={() => {
              setLeque(false);
              setPainel(true);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- ícone de 1 KB, sem ganho no otimizador */}
            <img src="/midia/icones/formulario-roxo.webp" alt="" width={22} height={22} />
          </button>
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className={`${s.atalho} ${s.whatsapp}`}
            data-rotulo="WhatsApp"
            aria-label="Falar com a WordCom pelo WhatsApp"
            onClick={() => setLeque(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.075-.792.372-.273.297-1.04 1.016-1.04 2.479s1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.981.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 7.021 2.91 9.825 9.825 0 0 1 2.9 7.024c-.002 5.45-4.437 9.884-9.884 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.304-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
            </svg>
          </a>
        </div>

        <button
          ref={polvo}
          type="button"
          className={s.polvo}
          aria-label={leque ? "Fechar atalhos de contato" : "Abrir atalhos de contato"}
          aria-expanded={leque}
          aria-controls="atalhos-contato"
          onClick={() => setLeque((a) => !a)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ícone de 8 KB, sem ganho no otimizador */}
          <img src="/midia/icones/polvo-roxo.webp" alt="" width={32} height={32} />
        </button>
      </div>

      <div
        id="contato-flutuante"
        className={s.painel}
        role="dialog"
        aria-modal="false"
        aria-labelledby="contato-flutuante-titulo"
        data-aberto={painel || undefined}
        inert={!painel}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            minimizar();
          }
        }}
      >
        <div className={s.topo}>
          <h2 id="contato-flutuante-titulo" ref={titulo} tabIndex={-1} className={s.titulo}>
            Conte seu próximo projeto
          </h2>
          <button type="button" className={s.minimizar} onClick={minimizar} aria-label="Minimizar formulário">
            <Minimize2 aria-hidden size={18} strokeWidth={2.2} />
          </button>
        </div>
        <div className={s.corpo}>
          <FormularioContato prefixoId="flutuante-" nomeFormulario="contato_wordcom_flutuante" />
        </div>
      </div>
    </>
  );
}
