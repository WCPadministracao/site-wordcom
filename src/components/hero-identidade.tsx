import { ChamadaMobile } from "@/components/chamada-mobile";
import { IrisScroll } from "@/components/ui/iris-scroll";
import { LogoWordcomGiratorio } from "@/components/ui/logo-wordcom-giratorio";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";
import s from "./hero-identidade.module.css";

/* Hero da identidade nova (branch identidade-nova).

   A frase abre a página em branco sobre o preto. O círculo no meio dela é o
   "ponto" de entrada: a rolagem o abre até ocupar a tela, e lá dentro está a
   logo giratória (SVG), à direita.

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
    <>
      {/* Parallax na saída da hero (comportamento do Parallax Layers da Osmo,
        sem o conteúdo do demo, por decisão do dono). Quando a hero solta da
        tela e sobe, as camadas sobem mais devagar que a página: a logo na
        camada 3 (40 yPercent) e a chamada na 4 (10). As duas camadas têm o
        tamanho da tela, então o deslocamento é o mesmo no desktop e no
        celular. Liga também o Lenis (rolagem suave) no site inteiro. */}
      <ParallaxComponent alvo="#inicio" start="100% 100%" end="100% 0%" />
      <IrisScroll
        id="inicio"
        className={s.fonte}
        heading
        text="Viva a experiência de ser Wordcom"
        ground="#000000"
        ink="#eeeeee"
        inside="#000000"
        inkInside="#eeeeee"
        ring="#ff5f01"
        length={2}
        /* A frase é digitada (TextType), por decisão do dono, com os valores do
         exemplo que ele mandou. A bolinha não sai do lugar: a frase guarda o
         espaço inteiro desde o começo (ver iris-scroll.tsx). initialDelay
         espera o círculo aparecer (0,55s) antes da primeira tecla. */
        typing={{
          typingSpeed: 125,
          initialDelay: 600,
          pauseDuration: 3800,
          deletingSpeed: 75,
          // Sem erros de digitação: a frase sai sempre certa (decisão do dono).
          mistakes: 0,
          loop: true,
          cursorColor: "#ff5f01",
          cursorBlinkDuration: 0.9,
        }}
        media={
          <div className={s.palco} data-parallax-layer="3">
            <LogoWordcomGiratorio className={s.logo} />
          </div>
        }
      >
        {/* Lado esquerdo, ao lado da logo. Aparece quando o círculo termina de
          abrir (o IrisScroll anima h2 na chegada).
          Decisões do dono, registradas porque o piso recusa por padrão:
          - caixa-alta: o texto fica em sentence case no HTML e vira maiúsculo
            no CSS, para leitor de tela não soletrar
          - "hub" e "comunicação" em destaque, em laranja #ff5f01 (6,9:1 no preto) */}
        {/* Duas versões da mesma chamada, uma por tela (a outra fica com
          display: none, fora da árvore de acessibilidade):
          - desktop: o h2 de sempre, que o IrisScroll sobe na chegada
          - celular: centralizada sob a logo, com o TextEffect (desfoque letra
            a letra), por decisão do dono */}
        <div className={s.camada} data-parallax-layer="4">
          <div className={s.lado}>
            <h2 className={`${s.chamada} ${s.soDesktop}`}>
              Um <em className={s.destaque}>hub</em> de{" "}
              <em className={s.destaque}>comunicação</em> completo
            </h2>
            <ChamadaMobile
              texto="Um hub de comunicação completo"
              realce={["hub", "comunicação"]}
              className={`${s.chamada} ${s.chamadaMobile}`}
              realceClassName={s.destaque}
            />
          </div>
        </div>
      </IrisScroll>
    </>
  );
}
