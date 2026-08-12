# Zé Byte e Chico Mega — Streaming Analytics

Aplicação local em TypeScript para capturar manualmente métricas visíveis no Spotify for Artists, Amazon Music for Artists e YouTube Studio. O projeto não automatiza login, não lê credenciais e não envia dados para servidores externos.

## Estrutura

```text
apps/
  extension/              extensão privada Firefox (Manifest V3)
  dashboard/              Nuxt 4 + Vue 3 + Tailwind + Chart.js
packages/
  domain/                 entidades e analytics puros
  storage/                contrato, IndexedDB e import/export
  platform-adapters/      DOM → raw → parser por plataforma
  shared/                 normalização numérica, UUID e fingerprint
```

## Requisitos

- Node.js 22 ou superior (requisito atual do Nuxt 4)
- pnpm 10
- Firefox

## Instalação

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm build
```

### Extensão

Para desenvolvimento contínuo:

```bash
pnpm dev:extension
```

No Firefox, acesse `about:debugging#/runtime/this-firefox`, clique em **Carregar extensão temporária** e selecione `apps/extension/dist/manifest.json`.

Acesse uma tela de analytics em uma das plataformas suportadas, abra o popup e clique em **Capturar métricas**. Se a interface da plataforma mudar, atualize somente `packages/platform-adapters/src/<plataforma>/selectors.ts` e o leitor do mesmo adapter.

### Dashboard

```bash
pnpm dev:dashboard
```

Abra `http://127.0.0.1:3000`. Como extensões e páginas web não compartilham a mesma origem de IndexedDB, exporte o JSON no popup e importe-o em **Configurações**.

## Scripts

| Comando | Ação |
| --- | --- |
| `pnpm test` | testes unitários de analytics, parsing e normalização |
| `pnpm typecheck` | TypeScript em todos os workspaces |
| `pnpm lint` | ESLint do monorepo |
| `pnpm build:extension` | gera `apps/extension/dist` |
| `pnpm build:dashboard` | gera o build Nuxt |
| `pnpm build` | compila todos os workspaces |

## Dados e segurança

- Captura somente após clique explícito.
- Content scripts apenas leem métricas presentes no DOM da página suportada.
- Cookies, tokens, senhas e credenciais não entram no modelo nem no storage.
- Query strings e fragments são removidos de `sourceUrl` antes da persistência.
- Snapshots guardam valores absolutos em ISO 8601 UTC.
- Backups usam `{ schemaVersion: 1, snapshots: [] }` e incluem `exportedAt`.
- UUID identifica cada snapshot; fingerprint evita importações acidentalmente duplicadas.

## MySQL no futuro

O domínio não conhece IndexedDB. Para usar MySQL, implemente `SnapshotRepository` atrás de uma API e componha o `StorageGateway` com o novo repositório. Nenhum adapter ou componente do dashboard precisa importar o driver do banco.

## Validação manual recomendada

1. Capture uma página de cada plataforma com métricas visíveis.
2. Confirme que métricas ausentes não aparecem como zero no JSON.
3. Exporte na extensão e importe no dashboard.
4. Confira Overview, Músicas, Plataformas e Histórico em desktop e em uma viewport móvel.
5. Navegue apenas com teclado e teste `prefers-reduced-motion`.
