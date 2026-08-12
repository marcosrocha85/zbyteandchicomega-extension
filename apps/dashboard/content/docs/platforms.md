---
title: Plataformas e métricas
description: O que cada adapter tenta capturar e como manter os seletores.
order: 4
---

# Plataformas e métricas

Nem todas as fontes oferecem os mesmos campos. Valores indisponíveis permanecem `undefined`.

- **Spotify:** seguidores, ouvintes, streams, listeners e saves quando visíveis.
- **Amazon Music:** seguidores, ouvintes/fãs, streams e listeners quando visíveis.
- **YouTube Studio:** inscritos, espectadores únicos, views e likes quando visíveis.

O pipeline é `DOM → RawPlatformMetrics → parser → StreamingSnapshot`. Seletores ficam isolados em um arquivo por plataforma. O parser numérico compartilhado reconhece milhares e milhões em formatos brasileiros e internacionais.
