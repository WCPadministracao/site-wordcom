import { IrisScroll } from "@/components/ui/iris-scroll";
import { LogoWordcom3D } from "@/components/ui/logo-wordcom-3d";
import s from "./hero-identidade.module.css";

/* Hero da identidade nova (branch identidade-nova).

   A frase abre a página em laranja sobre o preto. O círculo roxo no meio dela
   é o "ponto" de entrada: a rolagem o abre até ocupar a tela, e lá dentro está
   a logo 3D, à direita.

   Papel das cores, decidido pelo dono:
   - #000000 preto: chão da frase
   - #ff5f01 laranja: a frase (sobre o preto: 6,9:1) e a logo
   - #8f26c1 roxo: dentro do círculo. A logo laranja sobre roxo puro daria
     2,1:1, então o roxo escurece até o preto atrás dela (hero-identidade.module.css)
   - #eeeeee claro: a frase onde o círculo passa (sobre o roxo: 5,6:1)

   O alvo do "Pular para o conteúdo" (#inicio) mora aqui, como morava na hero
   antiga. */

export function HeroIdentidade() {
  return (
    <IrisScroll
      id="inicio"
      heading
      text="Viva a experiência de ser Wordcom"
      ground="#000000"
      ink="#ff5f01"
      inside="#8f26c1"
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
