"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import s from "./botao-seta.module.css";

/* Arrow Fill Button (@hyperiux, 21st.dev, licença MIT), por decisão do dono,
   na cor #8f26c1. Comportamento lido do código publicado da demo:

   - em repouso: pílula roxa, rótulo branco e um círculo branco com a seta
     roxa encostado na direita;
   - no hover: o círculo branco se estica até virar a pílula inteira e o
     rótulo passa a roxo junto (uma cópia do rótulo recortada pelo mesmo
     contorno do círculo);
   - a seta da direita encolhe saindo para a direita, e a outra cresce
     entrando pela esquerda;
   - 450ms em cubic-bezier(0.785,0.135,0.15,0.86) em tudo;
   - no toque o efeito dispara no pointerdown e se mantém 450ms depois de
     soltar (no original, data-pressed).

   Diferença deliberada: o original é um <a>; aqui é <button>, porque envia o
   formulário. O foco de teclado ganha o mesmo estado do hover. */

const DURACAO_MS = 450;

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function BotaoSeta({ children, className, onPointerDown, onPointerUp, onPointerCancel, ...props }: Props) {
  const [pressionado, setPressionado] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const soltar = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setPressionado(false);
      timer.current = null;
    }, DURACAO_MS);
  };

  const aoApertar = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(e);
    if (e.pointerType === "mouse") return;
    if (timer.current) window.clearTimeout(timer.current);
    setPressionado(true);
  };

  const aoSoltar = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerUp?.(e);
    if (e.pointerType !== "mouse") soltar();
  };

  const aoCancelar = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerCancel?.(e);
    if (e.pointerType !== "mouse") soltar();
  };

  return (
    <button
      {...props}
      data-pressed={pressionado ? "true" : "false"}
      onPointerDown={aoApertar}
      onPointerUp={aoSoltar}
      onPointerCancel={aoCancelar}
      className={className ? `${s.botao} ${className}` : s.botao}
    >
      <span className={s.rotulo}>{children}</span>
      {/* camada branca com o rótulo roxo: começa recortada no contorno do
          círculo e abre até a pílula inteira */}
      <span className={s.preenchimento} aria-hidden="true">
        <span className={s.rotulo}>{children}</span>
      </span>
      <span className={s.circulo} aria-hidden="true">
        <ArrowRight className={`${s.seta} ${s.setaEntra}`} strokeWidth={1.8} />
        <ArrowRight className={`${s.seta} ${s.setaSai}`} strokeWidth={1.8} />
      </span>
    </button>
  );
}
