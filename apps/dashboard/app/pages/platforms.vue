<script setup lang="ts">
import type { StreamingPlatform } from '@zbm/domain'
import { formatDate, formatMetric, knownPlays, platformNames } from '~/utils/metrics'

const { snapshots, latestByPlatform } = useSnapshots()
const platforms: StreamingPlatform[] = ['spotify', 'amazon', 'youtube']
const countFor = (platform: StreamingPlatform) => snapshots.value.filter((item) => item.platform === platform).length
</script>

<template>
  <header>
    <p class="eyebrow">Plataformas</p>
    <h1 class="page-title mt-2">Cobertura das fontes</h1>
    <p class="page-copy">Cada plataforma expõe métricas diferentes. O painel mostra somente o que foi realmente capturado.</p>
  </header>

  <section class="mt-8 grid gap-4 lg:grid-cols-3">
    <article v-for="platform in platforms" :key="platform" class="panel p-5">
      <div class="flex items-start justify-between gap-3">
        <div><h2 class="text-lg font-extrabold">{{ platformNames[platform] }}</h2><p class="text-muted mt-1 text-xs">{{ countFor(platform) }} snapshots locais</p></div>
        <span class="rounded-full px-2 py-1 text-[10px] font-bold" :class="latestByPlatform.has(platform) ? 'bg-[#dcecdf] text-[#14643e]' : 'bg-[#ecece8] text-muted'">{{ latestByPlatform.has(platform) ? 'com dados' : 'sem dados' }}</span>
      </div>
      <dl class="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
        <div><dt class="text-muted text-xs">Reproduções</dt><dd class="mt-1 font-bold">{{ formatMetric(latestByPlatform.get(platform) ? knownPlays(latestByPlatform.get(platform)!) : undefined) }}</dd></div>
        <div><dt class="text-muted text-xs">Músicas</dt><dd class="mt-1 font-bold">{{ latestByPlatform.get(platform)?.tracks.length ?? '—' }}</dd></div>
        <div><dt class="text-muted text-xs">Seguidores</dt><dd class="mt-1 font-bold">{{ formatMetric(latestByPlatform.get(platform)?.artist?.followers) }}</dd></div>
        <div><dt class="text-muted text-xs">Ouvintes</dt><dd class="mt-1 font-bold">{{ formatMetric(latestByPlatform.get(platform)?.artist?.listeners) }}</dd></div>
      </dl>
      <p class="mt-6 border-t border-line pt-4 text-xs text-muted">Última captura: {{ formatDate(latestByPlatform.get(platform)?.capturedAt) }}</p>
    </article>
  </section>
</template>
