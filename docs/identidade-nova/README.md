# Identidade nova — insumos da hero

Material de partida para a nova hero (branch `identidade-nova`). O papel de cada cor
e a estrutura da hero ainda serão definidos no prompt da hero.

## Paleta da hero

| Hex | Nota |
|---|---|
| `#000000` | preto |
| `#ff5f01` | laranja |
| `#eeeeee` | claro |
| `#8f26c1` | roxo |

## Logo 3D — `logo-wordcom-3d-giratorio.html`

Arquivo original, sem alterações. Three.js: o polvo + "wordcom" ficam no centro e o anel de
texto gira; balanço em Y; dá para arrastar com o `OrbitControls`.

Pontos a resolver na integração:

- **Cor:** o HTML usa `0xFB5A02`, e a paleta pede `#ff5f01`. Estão próximas, mas não são iguais.
- **Dependência:** o HTML carrega `three@0.181.0` por CDN/importmap, o que não funciona no
  Next. Por isso o projeto instala `three@0.181.0` + `@types/three` via npm.
- **Acessibilidade:** o loop de `requestAnimationFrame` não respeita `prefers-reduced-motion`
  (é ban do piso). Com motion reduzido, a logo precisa ficar parada ou com o anel estático.
- **Performance:** o loop roda sem parar. Pausar fora da viewport e com a aba oculta.
