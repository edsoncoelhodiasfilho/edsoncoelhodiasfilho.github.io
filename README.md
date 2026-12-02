# ERALIS — Catálogo de produtos

## Estrutura

Mantenha estes arquivos juntos na mesma pasta:
- `index.html`
- `app.js`
- `style.css`
- `products.json`
- `eralis-logo.png`
- `assets/presepio-arvore-da-esperanca.webp`

## Publicar no GitHub Pages

1. Extraia o ZIP.
2. Envie **o conteúdo desta pasta** para a raiz do repositório (não envie uma pasta externa contendo tudo).
3. No GitHub, abra Settings → Pages.
4. Em Build and deployment, selecione Deploy from a branch, escolha a branch principal e a pasta `/ (root)`.
5. Salve e aguarde a publicação.

O arquivo `products.json` precisa ficar no mesmo nível de `index.html`. O caminho da imagem é relativo e deve permanecer em `assets/`.

## Testar no computador

Não abra `index.html` com duplo clique (`file://`), pois o navegador bloqueia o `fetch()` do JSON. Na pasta extraída, execute:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Cadastrar produtos

Edite `products.json`, mantendo uma lista JSON. Exemplo:

```json
[
  {
    "id": "presepio-arvore-da-esperanca",
    "name": "Presépio Decorativo Árvore da Esperança",
    "category": "Natal",
    "description": "Composição natalina com árvore decorativa e presépio.",
    "images": ["assets/presepio-arvore-da-esperanca.webp"],
    "mlUrl": "https://www.mercadolivre.com.br/presepio-decorativo-arvore-da-esperanca/p/MLB2130210234?pdp_filters=item_id:MLB5559722855",
    "active": true
  }
]
```

`price` é opcional. Se informado, use número (por exemplo `39.90`); se omitido, o catálogo não exibe preço e o comprador consulta o anúncio.
