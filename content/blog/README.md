# Artigos do Blog WordCom

Cada artigo é **um arquivo** nesta pasta: `content/blog/<slug>.md`.
O nome do arquivo vira o endereço: `ia-na-midia.md` → `/blog/ia-na-midia`.
Use minúsculas, sem acento, palavras separadas por hífen.

O site lê esta pasta no build. Um artigo fora do formato **quebra o build** com uma
mensagem dizendo o arquivo e o campo — isso impede que um artigo malformado vá ao ar.

## Formato

```md
---
titulo: Como a IA está mudando a mídia programática
resumo: Uma frase de 140 a 180 caracteres. Aparece na listagem e no Google.
data: 2026-12-28
categoria: IA
capa: /blog/ia-na-midia/capa.webp
capaAlt: Painel de campanha com gráficos de desempenho
rascunho: false
---

Primeiro parágrafo do texto.

## Subtítulo

Mais texto, com **negrito**, *itálico* e [links](https://exemplo.com).
```

| Campo | Obrigatório | Regra |
|---|---|---|
| `titulo` | sim | uma linha |
| `resumo` | sim | uma linha, 140–180 caracteres |
| `data` | sim | `AAAA-MM-DD`; o blog ordena do mais novo para o mais antigo |
| `categoria` | sim | uma de: `Marketing Digital`, `Publicidade`, `IA`, `SEO`, `Comunicação`, `Tecnologia`, `WordCom` |
| `capa` | não | caminho em `public/`, de preferência `/blog/<slug>/capa.webp` (1600×900, 16:9) |
| `capaAlt` | se tiver capa | descrição da imagem para quem não enxerga |
| `rascunho` | não | `true` = só aparece em desenvolvimento (`next dev`), nunca no site publicado |

## Texto (Markdown)

- `## Subtítulo` e `### Subtítulo menor` (o título do artigo já é o `titulo`; não use `#`)
- listas com `-` ou `1.`
- `> citação`
- imagem no meio do texto: `![descrição](/blog/<slug>/foto.webp "legenda opcional")`
- HTML no meio do texto **não** é interpretado: aparece como texto. Links só com
  `https://`, `mailto:`, `tel:` ou caminhos do próprio site.

## Imagens

Ficam em `public/blog/<slug>/`. Formato WebP, capa em 1600×900.
