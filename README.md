# O Corvo Mensageiro

Site do jornal do Reino de Zalia. Feito com [Eleventy](https://www.11ty.dev/).

## Rodar no computador

```
npm install
npm run dev
```

Abre em http://localhost:8080 e atualiza sozinho quando você salva um arquivo.

## Nova edição

Crie um arquivo em `src/edicoes/`, por exemplo `002-nome-do-caso.md`, copiando o cabeçalho da edição 1:

```
---
numero: 2
titulo: Título da manchete
chamada: Uma ou duas frases que aparecem embaixo do título e na lista de edições.
data: Semana de tal, ano 214 da Carta
escritor: nome do escritor anônimo que ganhou a votação
votos: quatro votos contra três
---
```

Depois vem o texto do caso. Provas são parágrafos começando com `>`.
Para começar o conto, coloque uma linha só com `<!-- conto -->` e escreva embaixo.

A edição com o maior `numero` vira a capa. Se ainda for rascunho, ponha `rascunho: true` no cabeçalho.

## Figuras

Um arquivo por pessoa em `src/figuras/`. No cabeçalho:

- `nome` e `cargo`
- `edicoes: [1, 2]` com os números das edições em que ela aparece (as da última edição vão para "Nesta semana")
- `sempre: true` se for alguém fixo do reino

## Ilustração da edição

As ilustrações são gravuras antigas em domínio público (o Wikimedia Commons mostra a licença de cada uma;
procure por coisas como "engraving 1850", "woodcut", "gravure"). Baixe a imagem e pinte nas cores do jornal:

```
node ferramentas/gravura.js baixada.jpg src/img/edicoes/002.jpg
```

Se a gravura tiver legenda embaixo, corte com `--recorte=0,0,1,0.88` (frações: esquerda, topo, direita, baixo).
Depois, no cabeçalho da edição:

```
ilustracao: /img/edicoes/002.jpg
legenda: O que a imagem mostra.
credito: Gravura de Fulano, 1850.
```

## Publicar

O site está no GitHub Pages. Toda vez que você envia mudanças para o GitHub, ele se publica sozinho em 1 ou 2 minutos:

```
git add .
git commit -m "Edição nº 3"
git push
```
