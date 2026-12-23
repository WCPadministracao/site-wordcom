"use client";

import { usePathname } from "next/navigation";
import { House, Users, Lightbulb, Star, FolderKanban, Newspaper, ClipboardList } from "lucide-react";
import { NavBar, type NavItem } from "@/components/ui/tubelight-navbar";

/* Invólucro com as seções deste site.

   POR QUE ELE EXISTE

   O `layout.tsx` é Server Component e o `NavBar` é Client Component. Ícones
   do lucide são funções de componente, e função não atravessa essa fronteira:
   o React recusa com "Functions cannot be passed directly to Client
   Components". Foi exatamente o erro que apareceu ao ligar a barra direto no
   layout.

   Com este invólucro — que é cliente — o array nasce do lado certo da
   fronteira, e o `NavBar` mantém a mesma API `items` que o componente
   original tinha. O layout passa a importar um componente sem props.

   O array é constante de módulo, então sua referência não muda entre
   renders: o NavBar usa `items` como dependência do IntersectionObserver, e
   um array novo a cada render recriaria o observador sem parar. */

const SECOES: NavItem[] = [
  { name: "Home", hash: "#inicio", icon: House, imageSrc: "/marca/polvo-laranja.png" },
  { name: "A Wordcom", hash: "#quem-somos", icon: Users },
  { name: "Soluções", hash: "#solucoes", icon: Lightbulb },
  { name: "Cases", hash: "#cases", icon: Star },
  { name: "Projetos", hash: "#projetos", icon: FolderKanban },
  // Leva direto ao formulário (seção #contato). No desktop aparece "Contato";
  // no celular, o ícone de formulário (decisão do dono).
  { name: "Contato", hash: "#contato", icon: ClipboardList },
  // Página própria, não seção da home (fica ativo em /blog e nos artigos).
  // Fica por último, depois de Contato (decisão do dono).
  { name: "Blog", href: "/blog", icon: Newspaper },
];

/* Rotas que não recebem a barra.

   A /bio é a página de links do Instagram: ela existe para entregar cinco
   destinos e nada mais. A barra pousava em cima da logo, que ali é o fundo da
   página em tamanho real, e oferecia uma navegação que disputa atenção com os
   próprios links — exatamente o que uma página de link na bio não pode fazer.

   A decisão mora aqui, e não no `tubelight-navbar.tsx`: aquele é o componente
   genérico da barra e não deve conhecer rotas deste site. Este invólucro já é
   o lugar do que é específico da WordCom. */
const ROTAS_SEM_BARRA = ["/bio"];
const ROTAS_BARRA_SO_DESKTOP = ["/documentos-institucionais"];

export function NavbarWordcom() {
  const rota = usePathname();

  /* o hook roda antes do retorno curto, então a ordem dos hooks não varia */
  const escondida = ROTAS_SEM_BARRA.some(
    (r) => rota === r || rota.startsWith(`${r}/`),
  );
  if (escondida) return null;

  /* Páginas de Ética e compliance: no celular a barra cobria o "Voltar ao
     site" do cabeçalho; lá ela some, no desktop fica (institucional.css). */
  const soDesktop = ROTAS_BARRA_SO_DESKTOP.some(
    (r) => rota === r || rota.startsWith(`${r}/`),
  );
  if (soDesktop) {
    return (
      <div className="navbarSoDesktop">
        <NavBar items={SECOES} />
      </div>
    );
  }

  return <NavBar items={SECOES} />;
}
