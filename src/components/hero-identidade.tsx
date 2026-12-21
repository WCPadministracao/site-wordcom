import { IrisScroll } from "@/components/ui/iris-scroll";
import { LogoWordcom3D } from "@/components/ui/logo-wordcom-3d";
import s from "./hero-identidade.module.css";

/* Hero da identidade nova (branch identidade-nova).

   A frase abre a página sobre o roxo. O círculo preto no meio dela é o "ponto"
   de entrada: a rolagem o abre até ocupar a tela, e lá dentro está a logo 3D,
   à direita.

   Papel das cores, decidido pelo dono:
   - #8f26c1 roxo: chão da frase (texto #eeeeee sobre ele: 5,6:1)
   - #000000 preto: dentro do círculo
   - #ff5f01 laranja: a logo (sobre o preto: 6,9:1; sobre o roxo daria 2,1:1,
     por isso a logo nunca fica sobre o roxo)
   - #eeeeee claro: o texto

   O alvo do "Pular para o conteúdo" (#inicio) mora aqui, como morava na hero
   antiga. */

export function HeroIdentidade() {
  return (
    <IrisScroll
      id="inicio"
      heading
      text="Viva a experiência de ser Wordcom"
      ground="#8f26c1"
      ink="#eeeeee"
      inside="#000000"
      inkInside="#eeeeee"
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
