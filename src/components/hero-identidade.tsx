import { IrisScroll } from "@/components/ui/iris-scroll";
import { LogoWordcom3D } from "@/components/ui/logo-wordcom-3d";
import s from "./hero-identidade.module.css";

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
      {/* Lado esquerdo: o texto que o dono vai mandar entra aqui. */}
    </IrisScroll>
  );
}
