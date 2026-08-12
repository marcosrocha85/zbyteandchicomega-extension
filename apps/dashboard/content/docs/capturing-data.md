---
title: Capturando dados
description: Fluxo manual e limitações intencionais da captura nas plataformas.
order: 2
---

# Capturando dados

1. Entre normalmente no Spotify for Artists, Amazon Music for Artists ou YouTube Studio.
2. Abra uma tela de analytics que mostre as métricas desejadas.
3. Clique no ícone da extensão.
4. Clique em **Capturar métricas**.
5. Exporte o JSON e importe-o no dashboard.

A extensão lê somente o DOM visível após a ação explícita. Ela não automatiza login, não captura cookies ou tokens e não executa em segundo plano.

Se uma captura ficar vazia depois de uma atualização da plataforma, ajuste apenas os seletores em `packages/platform-adapters/src/<plataforma>/selectors.ts`.
