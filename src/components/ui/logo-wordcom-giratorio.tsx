import { CAMINHO_ANEL, CAMINHO_CENTRO } from "./logo-wordcom-giratorio-dados";
import estilos from "./logo-wordcom-giratorio.module.css";

/* Logo da WordCom em SVG: polvo + "wordcom" parados no centro, e o anel de
   texto girando em volta (uma volta a cada 28s, como no original).
   Porte do docs/identidade-nova/logo-wordcom-giratorio.html, que substituiu a
   logo 3D (Three.js) na hero.

   O que mudou para morar dentro do site:
   - a cor é o laranja da paleta nova (#ff5f01); o HTML usava #FB5A02
   - o giro saiu do <animateTransform> (SMIL) para CSS, para poder parar com
     prefers-reduced-motion
   - o anel gira em torno de (835, 444): o grupo de fora leva a origem para
     esse ponto e o de dentro desfaz o deslocamento, então a rotação CSS em
     torno de 0 0 cai exatamente no centro, sem depender de transform-box */

type Props = {
  /** Cor da logo. */
  cor?: string;
  /** Segundos para o anel de texto dar uma volta. */
  volta?: number;
  className?: string;
};

export function LogoWordcomGiratorio({ cor = "#ff5f01", volta = 28, className }: Props) {
  return (
    <svg
      className={className ? `${estilos.logo} ${className}` : estilos.logo}
      viewBox="415 24 840 840"
      role="img"
      aria-label="WordCom: a última palavra em comunicação"
    >
      <g fill={cor} fillRule="evenodd">
        <g transform="translate(835 444)">
          <g className={estilos.anel} style={{ animationDuration: `${volta}s` }}>
            <path transform="translate(-835 -444)" d={CAMINHO_ANEL} />
          </g>
        </g>
        <path d={CAMINHO_CENTRO} />
      </g>
    </svg>
  );
}

export default LogoWordcomGiratorio;
