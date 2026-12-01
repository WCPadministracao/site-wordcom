---
title: Site institucional da WordCom
aliases:
  - Projeto WordCom
  - Site WordCom
tags:
  - projeto
  - wordcom
  - nextjs
  - documentacao
atualizado_em: 2026-11-12
---

# Site institucional da WordCom

O site apresenta a agência, suas soluções, portfólio, plataformas próprias, agenda e canais de contato. A página inicial reúne a apresentação comercial. As páginas de cases, a bio e os documentos institucionais atendem a acessos específicos.

- **Domínio oficial** [wordcom.com.br](https://wordcom.com.br)
- **Página de links para redes sociais** [wordcom.com.br/bio](https://wordcom.com.br/bio)
- **Hospedagem** Vercel, projeto `site-wordcom`
- **Escopo desta nota** código e arquivos do projeto na data acima. A publicação pode corresponder a uma revisão anterior. Por exemplo, o selo mLabs Partner Silver está no código local e foi conferido no servidor de desenvolvimento.

## Arquitetura

O Next.js App Router define as rotas em `src/app/`. A maior parte das páginas é pré-renderizada. Os componentes que dependem de eventos, rolagem, preferências ou estado do navegador são componentes cliente. O envio de contato roda no servidor por uma rota de API.

```mermaid
flowchart LR
    V["Visitante"] --> S["Site Next.js na Vercel"]
    S --> P["Home, cases, projetos, bio e documentos"]
    P --> A["Imagens, vídeos e PDFs em public"]
    P --> F["Formulário de contato"]
    F --> R["POST /api/lead"]
    R --> G["Google Workspace via SMTP"]
    G --> C["Caixa do comercial"]
    P --> B["Preferências de cookies"]
    B --> T["Consent Mode v2 e Google Tag Manager"]
```

| Tecnologia | Uso no projeto |
| --- | --- |
| Next.js 16.3.8, React 19.2.8, TypeScript 5 | Rotas, renderização, componentes e API |
| CSS, CSS Modules, Tailwind CSS 4 no PostCSS | Estilos globais e por componente. O visual das páginas é definido principalmente em CSS |
| Motion, Radix UI, Embla, React Fast Marquee e Lucide | Animações, acordeões, carrosséis, faixas e ícones |
| Nodemailer | Montagem e envio dos e-mails do formulário |
| FFmpeg e FFprobe | Processamento e inspeção de mídia |
| Node.js 24 e npm 11 | Ambiente conferido nesta revisão. Dependências fixadas em `package-lock.json` |
| ESLint, TypeScript, Node Test Runner e Playwright | Checagens de código, testes unitários e validações em navegador |

`src/app/layout.tsx` é o ponto comum das páginas. Monta a navegação, o fundo global, Montserrat, metadados e consentimento. `src/app/globals.css` organiza a ordem das folhas de estilo. `original.css` guarda o visual de origem, e as folhas seguintes aplicam ajustes por seção.

## Rotas

| Rota | Conteúdo ou comportamento |
| --- | --- |
| `/` | Página institucional, seções comerciais e formulário |
| `/cases/[slug]` | Case individual com conteúdo, imagens e mídia conforme o projeto |
| `/projetos/[slug]` | Páginas de ENIP, Jornal Portuário e Empreenda Sim |
| `/bio` | Links para o site, Instagram, TikTok, portfólio de vídeos e WhatsApp |
| `/documentos-institucionais` | Pasta interativa com capas, visualização dos PDFs e downloads |
| `/politica-de-cookies` | Política de cookies e informações sobre as preferências |
| `/codigodeetica`, `/procedimentosdecompliance`, `/preview/documentos` | Redirecionamentos permanentes para os documentos institucionais |
| `/robots.txt`, `/sitemap.xml`, `/opengraph-image.png` | Rastreamento, mapa de rotas e imagem para compartilhamento |
| `POST /api/lead` | Recebimento, validação e envio dos contatos por e-mail |

As páginas dinâmicas de cases e projetos usam `generateStaticParams` para gerar as páginas conhecidas. Seus slugs também alimentam o sitemap. O catálogo de cases está em `src/app/cases/[slug]/page.tsx`, com Liceu São Paulo, Tudo Bem, Vai Nessa, Porto 360, Dia da Mulher, Beach Tennis, Outubro Rosa, Encontro Regional e ODS Baixada Santista.

## Página inicial e recursos visuais

| Seção | Onde manter |
| --- | --- |
| Hero e indicadores | `src/components/hero-sequencia.tsx`, `src/app/hero-sequencia.css` e `src/app/page.tsx` |
| Quem somos | `src/components/quem-somos.tsx` e respectivo CSS Module |
| Soluções | Lista de serviços em `src/app/page.tsx`, anel em `src/components/solucoes-anel.tsx` e título rotativo em `src/components/ui/rotating-text.tsx` |
| Experiência setorial | Dados em `src/app/page.tsx`, FAQ em `src/components/ui/text-reveal-faqs.tsx` |
| Cases | Vitrine em `src/components/cases-coverflow.tsx`, detalhes em `src/app/cases/[slug]/page.tsx` |
| Marcas e clientes | Dados em `src/app/page.tsx`, faixa em `src/components/marcas-marquee.tsx`, enquadramento em `src/lib/marcas-enquadramento.ts` |
| Estrutura | Conteúdo em `src/app/page.tsx` e `src/components/texto-estrutura.tsx` |
| Plataformas próprias | Dados dos cards em `src/components/ui/images-scrolling-animation.tsx` e roda animada em `src/components/ui/works-wheel.tsx` |
| Agenda | Lista `eventos` em `src/app/page.tsx`, com datas no formato ISO |
| Contato e rodapé | `src/components/formulario-contato.tsx`, `src/components/footer-wordcom.tsx` e `src/app/footer-wordcom.css` |

A Hero desenha uma sequência de 240 imagens WebP no canvas. A rolagem define o quadro e o capítulo de texto. O código carrega quadros em lotes, prioriza os necessários e pode desenhar o quadro disponível mais próximo. Em larguras de até 780 px, usa o acervo vertical `public/midia/sequencia/mobile-teste-20261009/`. O desktop usa `public/midia/sequencia/desktop/`. Cada acervo segue a numeração de `frame-0001.webp` a `frame-0240.webp`.

Uma Hero parada antes da primeira rolagem é esperada. Com a preferência do sistema por movimento reduzido, a Hero também fica em um quadro fixo. Se ela continuar parada ao rolar com a animação habilitada, os pontos de diagnóstico são a preferência de movimento, os pedidos dos WebP na aba Network e os erros do console.

O título de soluções alterna “conectar”, “comunicar” e “transformar”. No celular, mede o espaço disponível para manter “Estratégia para” e a palavra mais larga em uma linha, com tamanho estável nas trocas. Na seção de plataformas, os cards da home apontam para sites externos de ENIP, Jornal Portuário e Empreenda Sim. As rotas internas de projetos continuam disponíveis e têm conteúdo próprio.

## Bio, documentos e identidade

- **Bio**. Os cinco links estão em `src/app/bio/page.tsx`. A aparência fica em `bio.module.css`. O fundo `public/marca/bio-fundo.webp` é gerado por `scripts/gera-fundo-bio.py`. O tamanho do título e dos cards depende da largura. Isso evita que eles mudem ao rolar quando as barras do navegador alteram a altura visível.
- **Documentos**. A lista de títulos, capas e páginas fica em `src/components/ui/folder-interaction.tsx`. Os cinco PDFs atuais são Código e Ética, Procedimentos de Compliance, Manual da Política de Segurança da Informação, Programa de Integridade Corporativa e Normativo Interno — Agentes Públicos.
- **Identidade**. `public/marca/` guarda logo, fundos e ícones. O favicon do polvo aparece no arquivo `src/app/favicon.ico` e nos formatos apontados pelos metadados do layout, incluindo PNG de 32 px e ícone de 180 px para Apple.
- **Selo de parceria**. `public/marca/mlabs-partner-silver.png` usa a transparência externa da arte original. O rodapé exibe o selo abaixo da descrição da agência, em 204 px no desktop e 184 px no celular.

Para incluir um documento, coloque em `public/documentos/` o PDF e sua capa PNG com o mesmo nome base seguido de `-capa`. Cadastre título, título curto, nome base e número de páginas em `folder-interaction.tsx`. Para exibir uma entrada específica no rodapé, acrescente seu link em `footer-wordcom.tsx`, seguindo o padrão atual que leva à página de documentos. Confira a abertura da pasta em tela estreita e os dois caminhos de acesso ao PDF, abrir e baixar.

Para incluir um case, cadastre o slug e o conteúdo na rota de cases, coloque os arquivos em `public/cases/` e associe o card ao mesmo slug na vitrine. Confira mídia, texto, retorno à vitrine e presença no sitemap. Para atualizar um projeto, revise tanto os dados do card na home quanto a página interna correspondente.

## Formulário e envio de e-mail

`FormularioContato` valida os campos, reúne origem e parâmetros UTM e envia JSON a `POST /api/lead`. A rota revalida os dados, limita o corpo a 16 KiB, trata o campo invisível antispam e aplica um limite de três tentativas por e-mail em dez minutos por instância. `src/lib/contato-email.ts` concentra a validação e a montagem da mensagem com conteúdo escapado.

O Nodemailer usa `smtp.gmail.com` com TLS na porta 465. A configuração de produção registrada usa `administracao@wordcom.com.br` como remetente e `comercial@wordcom.com.br` como destinatário fixo. O nome exibido é “WordCom | Contato do site”. O campo `Reply-To` recebe o e-mail do visitante. `next.config.ts` inclui a logo no pacote da função para que ela seja incorporada à mensagem.

| Variável | Função |
| --- | --- |
| `GOOGLE_SMTP_USER` | Conta Google Workspace usada como remetente |
| `GOOGLE_SMTP_APP_PASSWORD` | Senha de app da conta autenticada, armazenada como segredo |
| `CONTACT_EMAIL_ENABLED` | Na Vercel, `true` habilita o envio no ambiente configurado |

Para desenvolvimento, use `.env.local`. Na Vercel, use as variáveis do projeto no ambiente desejado. Após alterar valores em Production, publique uma nova versão. A senha fica no armazenamento privado do ambiente, fora do Git, da documentação e de variáveis `NEXT_PUBLIC_*`.

O teste unitário monta o MIME do e-mail sem enviar mensagem. Em um teste real autorizado, confira o recebimento no comercial, o remetente e o destino de “Responder”. O aceite pelo SMTP confirma que o servidor aceitou a mensagem, enquanto a conferência da caixa confirma a entrega.

## Cookies, GTM e SEO

O banner global permite aceitar, rejeitar ou escolher separadamente análise e publicidade. A preferência tem validade de 180 dias em `localStorage`, pode ser alterada pelo rodapé e é sincronizada entre abas. A lógica fica em `src/lib/cookies.ts` e a interface em `src/components/consentimento-cookies.tsx`.

O layout inicializa o Consent Mode v2 antes de carregar o container GTM `GTM-NPMMSFKF`. Na ausência de uma escolha válida, as categorias opcionais começam negadas. `ConsentimentoGtm` envia as atualizações e o evento `wordcom_consentimento`. No código atual, o formulário publica `lead_form_submit` no `dataLayer` quando o envio tem sucesso e a categoria de análise está permitida. Os acionadores e as condições de consentimento das tags são gerenciados no próprio GTM. A configuração publicada do container deve ser conferida no painel ou no Tag Assistant quando houver mudanças de rastreamento.

`src/lib/site.ts` concentra a origem pública usada pelos metadados, sitemap e robots. Os metadados gerais estão no layout. Rotas individuais podem definir títulos, descrições e imagens próprias. `sitemap.ts` reúne as páginas institucionais e os slugs de cases e projetos. A bio fica fora da lista do sitemap por decisão do projeto. `robots.ts` exclui o prefixo `/preview/` do rastreamento.

## Desenvolvimento, testes e publicação

Execute na raiz do repositório.

```powershell
npm ci
npm run dev
```

O servidor de desenvolvimento usa `http://localhost:3000` por padrão. As rotas mais úteis para conferir são `/`, `/bio`, `/documentos-institucionais` e os detalhes de cases e projetos afetados pela alteração.

```powershell
node --test tests/*.test.mjs
npx tsc --noEmit
npm run lint
npm run build
```

Os testes versionados cobrem validação e montagem de e-mail e persistência das preferências de cookies. Na revisão desta nota, **10 testes passaram**. O Node emitiu um aviso de detecção de módulo ao carregar os arquivos TypeScript dos testes.

Antes de publicar, revise `git status --short` e o diff para identificar o que vai junto. A CLI usa os arquivos locais do projeto, incluindo arquivos novos disponíveis no diretório. `.vercelignore` exclui dependências, saída de build, arquivos de ambiente e referências locais. As variáveis de produção são mantidas no painel da Vercel.

1. Valide a compilação e as páginas afetadas em desktop e celular.
2. Confira se `.vercel/project.json` aponta para `site-wordcom`.
3. Execute `npx vercel --yes` para uma prévia, quando precisar de um endereço separado para revisão.
4. Execute `npx vercel --prod --yes` para publicar a revisão aprovada em produção.
5. Após o status `READY` e a vinculação a `wordcom.com.br`, confira a página ou recurso alterado no domínio oficial. Para PDFs, abra o arquivo público. Para mudanças no formulário, faça o teste de entrega autorizado.

## Referências do repositório

Esta nota foi feita para ser lida sozinha no Obsidian. Os links abaixo funcionam como referências adicionais se você copiar as outras notas da pasta `docs/` junto com ela.

- [README do projeto](../README.md)
- [Bio WordCom e decisões de layout](bio-wordcom.md)
- [E-mail do formulário e proteções](contato-email.md)
- [Preferências de cookies](cookies.md)
- [Passo a passo do consentimento no GTM](gtm-consentimento-passo-a-passo.md)
- [Ordem de publicação no GTM](gtm-ordem-de-publicacao.md)
- [Auditoria de SEO de 19/10/2026](auditoria-seo-2026-10-19.md)
- [Validação de SEO na Vercel](validacao-seo-vercel.md)

Alguns guias registram etapas anteriores. `contato-email.md` mostra um remetente local antigo e `cookies.md` descreve a fase anterior ao GTM. Para o comportamento atual, use a configuração do ambiente, o código e as seções de e-mail e consentimento desta nota.
