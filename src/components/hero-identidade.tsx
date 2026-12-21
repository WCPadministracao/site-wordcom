import { Lexend } from "next/font/google";
import { IrisScroll } from "@/components/ui/iris-scroll";
import { LogoWordcom3D } from "@/components/ui/logo-wordcom-3d";
import s from "./hero-identidade.module.css";

/* Lexend nas frases da hero, escolhida pelo dono no lugar da Franie (que só
   existe como licença paga). Via next/font: self-hosted, com preload, e o
   latin-ext cobre os acentos. Aplicada na seção inteira, as duas frases e a
   dica "Role" herdam. O resto do site segue em Montserrat. */
const lexend = Lexend({ subsets: ["latin", "latin-ext"], display: "swap" });

/* Hero da identidade nova (branch identidade-nova).

   A frase abre a página em branco sobre o preto. O círculo no meio dela é o
   "ponto" de entrada: a rolagem o abre até ocupar a tela, e lá dentro está a
   logo 3D, à direita.

   Papel das cores, decidido pelo dono:
   - #000000 preto: chão da frase e dentro do círculo
   - #eeeeee claro: a frase (sobre o preto: 18:1)
   - #ff5f01 laranja: a logo (sobre o preto: 6,9:1) e o contorno do círculo.
     Como chão e interior são pretos, sem o contorno o círculo sumiria.
   - o fundo roxo atrás da logo saiu, por decisão do dono

   O alvo do "Pular para o conteúdo" (#inicio) mora aqui, como morava na hero
   antiga. */

export function HeroIdentidade() {
  return (
    <IrisScroll
      id="inicio"
      className={lexend.className}
      heading
      text="Viva a experiência de ser Wordcom"
      ground="#000000"
      ink="#eeeeee"
      inside="#000000"
      inkInside="#eeeeee"
      ring="#ff5f01"
      length={2}
      media={
        <div className={s.palco}>
          <LogoWordcom3D className={s.logo} />
        </div>
      }
    >
      {/* Lado esquerdo, ao lado da logo. Aparece quando o círculo termina de
          abrir (o IrisScroll anima h2 na chegada).
          Decisões do dono, registradas porque o piso recusa por padrão:
          - caixa-alta: o texto fica em sentence case no HTML e vira maiúsculo
            no CSS, para leitor de tela não soletrar
          - "hub" e "comunicação" em destaque, em laranja #ff5f01 (6,9:1 no preto) */}
      <div className={s.lado}>
        <h2 className={s.chamada}>
          Um <em className={s.destaque}>hub</em> de{" "}
          <em className={s.destaque}>comunicação</em> completo
        </h2>
      </div>
    </IrisScroll>
  );
}
