import type { CSSProperties, InputHTMLAttributes } from "react";
import s from "./check-neon.module.css";

/* Checkbox animado no desenho do Animated Check Box (@ringlabs, 21st.dev,
   "NeonCheckbox"), por decisão do dono, na cor do site #8f26c1. Estrutura,
   medidas e animações lidas do código publicado da demo: caixa de 30px com
   borda de 2px, check desenhado por stroke-dashoffset, brilho, quatro fios
   correndo pela borda, 12 partículas e 4 faíscas ao marcar.

   Os 3 anéis do código original ficaram de fora de propósito: lá eles têm a
   classe scale-0 do Tailwind v4 (propriedade `scale: 0`), que multiplica o
   transform da animação e os deixa invisíveis o tempo todo. Comparado quadro
   a quadro: no original eles nunca aparecem.

   Diferenças deliberadas:
   - o estado visual vem do :checked do próprio input, em CSS, e não de
     estado do React: o formulário faz form.reset() depois de enviar e o
     desenho precisa acompanhar;
   - o input não fica com display:none como no original (aí ele some para
     teclado e leitor de tela): fica transparente por cima da caixa, ainda
     clicável e focável, com anel de foco visível;
   - fundo da caixa branco no lugar do preto 80%: a seção de contato é um
     bloco branco. */

const PARTICULAS: [string, string][] = [
  ["25px", "-25px"], ["-25px", "-25px"], ["25px", "25px"], ["-25px", "25px"],
  ["35px", "0px"], ["-35px", "0px"], ["0px", "35px"], ["0px", "-35px"],
  ["20px", "-30px"], ["-20px", "30px"], ["30px", "20px"], ["-30px", "-20px"],
];

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function CheckNeon({ className, ...props }: Props) {
  return (
    <span className={className ? `${s.caixa} ${className}` : s.caixa}>
      <input type="checkbox" className={s.entrada} {...props} />
      <span className={s.moldura} aria-hidden="true">
        <span className={s.box}>
          <span className={s.checkArea}>
            <svg viewBox="0 0 24 24" className={s.check}>
              <path d="M3,12.5l7,7L21,5" />
            </svg>
          </span>
          <span className={s.brilho} />
          <span className={s.bordas}>
            <span className={`${s.fio} ${s.fio1}`} />
            <span className={`${s.fio} ${s.fio2}`} />
            <span className={`${s.fio} ${s.fio3}`} />
            <span className={`${s.fio} ${s.fio4}`} />
          </span>
        </span>
        <span className={s.particulas}>
          {PARTICULAS.map(([x, y], i) => (
            <span key={i} className={s.particula} style={{ "--x": x, "--y": y } as CSSProperties} />
          ))}
        </span>
        <span className={s.faiscas}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={s.faisca} style={{ "--r": `${i * 90}deg` } as CSSProperties} />
          ))}
        </span>
      </span>
    </span>
  );
}
