# Grimório Open5e — Talentos e itens mágicos

**Grimório Open5e** é um catálogo de talentos (feats) e itens mágicos de D&D 5e com abas, busca, filtros por pré-requisito, raridade, tipo, sintonização e fonte, detalhes completos e favoritos salvos no navegador. Os dados vêm da [Open5e API](https://open5e.com/), pública e sem chave.

![Preview](docs/screenshot.png)

## Funcionalidades

- **Duas abas**: Talentos (74) e Itens mágicos (1.618), com a contagem de cada catálogo.
- **Busca** por nome, descrição ou pré-requisito, sem diferenciar acentos.
- **Filtros de talentos** por pré-requisito (com/sem) e fonte (Level Up Advanced 5e, Tome of Heroes…).
- **Filtros de itens mágicos** por raridade (comum, incomum, raro, muito raro, lendário, artefato, varia), tipo (arma, armadura, poção, anel, item maravilhoso…), sintonização e fonte, com ordenação por nome ou raridade.
- **Barra de distribuição por raridade** na aba de itens.
- **Detalhes** com pré-requisito e benefícios do talento, ou tipo, raridade e sintonização do item; as descrições em Markdown simples (negrito, itálico, listas e tabelas) são renderizadas.
- **Favoritos** de talentos e itens salvos no `localStorage`, com filtro "Somente favoritos" e abertura direta pelo painel.
- **Paginação incremental** ("Mostrar mais").
- **Estados completos**: carregamento, erro com nova tentativa e estado vazio.

## API Pública Consumida

- **Talentos (sem chave)**: `https://api.open5e.com/v1/feats/?limit=500`
- **Itens mágicos (sem chave)**: `https://api.open5e.com/v1/magicitems/?limit=2000`

> Observações: os dois catálogos são baixados por inteiro e filtrados no navegador. O campo `prerequisite` às vezes vem como `null`, com o prefixo "Prerequisite:" ou entre asteriscos, e é limpo antes de exibir. A raridade aparece com grafias diferentes ("Rare", "rare", "common ", "uncommon (+1), rare (+2)…"), então é normalizada em grupos; raridades compostas entram em "Varia". O tipo "Weapon (any sword)" é agrupado como "Weapon".

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8.4.6**
- **ESLint** + **typescript-eslint**
- **Vitest 5.1.2** + **Testing Library** + **jsdom** (37 testes com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # EntryList, EntryDetail, RichText, FavoritesPanel e estados
├── hooks/           # useAsync e useLocalStorage
├── services/        # Cliente HTTP da Open5e (talentos e itens mágicos)
├── types/           # Tipagens de talentos, itens e favoritos
├── utils/           # Filtros, raridades, categorias, Markdown simples e favoritos
├── test/            # Setup do Vitest
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados fornecidos pela Open5e. Dungeons & Dragons é marca da Wizards of the Coast.
