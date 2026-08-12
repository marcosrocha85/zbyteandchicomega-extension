---
title: Persistência e backup
description: IndexedDB, deduplicação, formato JSON e caminho futuro para MySQL.
order: 3
---

# Persistência e backup

Os snapshots são armazenados no IndexedDB. Extensão e dashboard têm bancos separados por causa do isolamento de origem do navegador, por isso a transferência inicial é feita por exportação e importação manual.

O backup possui `schemaVersion: 1`, `exportedAt` e a lista completa de snapshots. Cada snapshot tem UUID e fingerprint. Como o horário UTC entra no fingerprint, duas capturas legítimas em horários diferentes continuam válidas.

## MySQL futuro

Para adicionar MySQL, implemente `SnapshotRepository` no lado de uma API e troque a composição do `StorageGateway`. Entidades, analytics, adapters e componentes não devem importar o driver do banco.
