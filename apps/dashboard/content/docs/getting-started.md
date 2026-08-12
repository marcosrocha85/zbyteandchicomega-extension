---
title: Primeiros passos
description: Prepare o monorepo, carregue a extensão e inicie o dashboard local.
order: 1
---

# Primeiros passos

## Requisitos

- Node.js 22 ou superior;
- pnpm 10;
- Firefox;
- acesso autenticado às áreas oficiais para artistas.

Na raiz do projeto, execute `pnpm install`, depois `pnpm build:extension` e `pnpm dev:dashboard`.

No Firefox, abra `about:debugging#/runtime/this-firefox`, escolha **Carregar extensão temporária** e selecione `apps/extension/dist/manifest.json`.

O dashboard estará em `http://127.0.0.1:3000`.
