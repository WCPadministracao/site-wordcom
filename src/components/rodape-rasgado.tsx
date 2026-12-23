"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, FileCheck2, MessageCircle, Settings2, ShieldCheck } from "lucide-react";
import { PushpinTearFooter } from "@/components/ui/pushpin-tear-footer";
import { abrirPreferenciasCookies } from "@/lib/cookies";
import s from "./rodape-rasgado.module.css";

/* Footer da WordCom no pôster rasgado (Pushpin Tear Footer), em todas as
   telas, por decisão do dono. No celular o conteúdo vira uma coluna e o
   papel se reorganiza (rodape-rasgado.module.css e pushpin-tear-footer).

   O conteúdo é o mesmo do footer de antes, sem tirar nada: logo, assinatura,
   descrição, selos D-U-N-S e mLabs, Explore, Soluções, contato (WhatsApp,
   telefone, briefing), os cinco documentos de ética e compliance, onde
   estamos, copyright, preferências de cookies e voltar ao topo.

   Cores (paleta do dono, com o preto do site como chão):
   - folha preta, texto #eeeeee, títulos #ffffff, destaques #ff5f01 (6,9:1)
   - papel laranja #ff5f01 por baixo do rasgo; a marca "wordcom." em #ffffff
     (texto de marca, grande); o texto pequeno do papel em preto, porque
     branco sobre o laranja dá 3:1, abaixo dos 4,5:1 do texto pequeno
   - alfinete #eeeeee */

type Props = {
  whatsapp: string;
  solucoes: string[];
  homeHref?: string;
  navegacao: { nome: string; href: string }[];
  documentos: { nome: string; icone: "escudo" | "arquivo" }[];
  seloDuns: string;
};

export function RodapeRasgado({ whatsapp, solucoes, homeHref = "", navegacao, documentos, seloDuns }: Props) {
  return (
    <PushpinTearFooter
      className={s.rodape}
      aria-label="Rodapé"
      marca={
        <a className={s.marca} href={`${homeHref}#inicio`} aria-label="WordCom: voltar ao início">
          wordcom
        </a>
      }
      laterais={[
        // a "Política de cookies" saiu do site; as preferências ficam no lado
        // esquerdo e o direito fica vazio (decisão do dono)
        <button key="preferencias" type="button" className={s.lateral} onClick={abrirPreferenciasCookies}>
          <span>Preferências de cookies</span>
          <Settings2 size={20} aria-hidden="true" />
        </button>,
        null,
      ]}
      rodape={
        <>
          <small>© 2026 WordCom Publicidade. Todos os direitos reservados.</small>
          <a className={s.topo} href={`${homeHref}#inicio`}>
            Voltar ao topo <ArrowUp size={18} aria-hidden="true" />
          </a>
        </>
      }
    >
      {/* Barra de cima: telefone, logo ao centro, briefing. */}
      <div className={s.barra}>
        <a className={s.telefone} href={whatsapp} target="_blank" rel="noreferrer">
          <MessageCircle size={20} aria-hidden="true" />
          <span>+55 (11) 97425-6616</span>
        </a>
        <a className={s.logo} href={`${homeHref}#inicio`} aria-label="WordCom: voltar ao início">
          <Image src="/marca/polvo-brilho.png" alt="" width={523} height={607} sizes="72px" />
        </a>
        <a className={s.briefing} href={`${homeHref}#contato`}>
          <i className={s.pulso} aria-hidden="true" />
          <span>Conte sobre seu projeto</span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>

      <div className={s.grade}>
        <div className={s.marcaBloco}>
          <p className={s.assinatura}>A última PALAVRA em comunicação</p>
          <p className={s.descricao}>
            Publicidade, marketing e comunicação integrada para conectar marcas, pessoas e resultados.
          </p>
          <div className={s.selos}>
            <iframe
              className={s.duns}
              title="Selo D-U-N-S Registered"
              srcDoc={seloDuns}
              width={114}
              height={97}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <Image
              className={s.mlabs}
              src="/marca/mlabs-partner-silver.png"
              alt="Selo mLabs Partner Silver"
              width={1474}
              height={586}
              sizes="184px"
            />
          </div>
        </div>

        <nav className={s.coluna} aria-labelledby="rodape-explore">
          <h2 id="rodape-explore">Explore</h2>
          <ul>
            {navegacao.map((item) => (
              <li key={item.href}>
                {/* âncora da home ganha o prefixo; rota própria (/blog) não */}
                <a href={item.href.startsWith("/") ? item.href : `${homeHref}${item.href}`}>{item.nome}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={s.coluna} aria-labelledby="rodape-solucoes">
          <h2 id="rodape-solucoes">Soluções</h2>
          <ul>
            {solucoes.map((solucao) => (
              <li key={solucao}>
                <a href={`${homeHref}#solucoes`}>{solucao}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.coluna}>
          <h2>Vamos conversar</h2>
          <a className={s.chamada} href={whatsapp} target="_blank" rel="noreferrer">
            Fale com a WordCom
          </a>
          <div className={s.onde}>
            <h3>Onde estamos</h3>
            <p>São Paulo, Santos e Campinas</p>
          </div>
        </div>
      </div>

      <nav className={s.compliance} aria-labelledby="rodape-compliance">
        <h2 id="rodape-compliance">Ética e compliance</h2>
        <ul>
          {documentos.map((doc) => (
            <li key={doc.nome}>
              <Link href="/documentos-institucionais">
                {doc.icone === "escudo" ? (
                  <ShieldCheck size={18} aria-hidden="true" />
                ) : (
                  <FileCheck2 size={18} aria-hidden="true" />
                )}
                <span>{doc.nome}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PushpinTearFooter>
  );
}
