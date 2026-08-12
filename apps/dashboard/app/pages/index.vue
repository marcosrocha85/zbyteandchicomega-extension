<script setup lang="ts">
import type { StreamingPlatform } from '@zbm/domain'
import {
  aggregateDailyPlays,
  formatDate,
  formatMetric,
  growthForDays,
  knownPlays,
  platformColors,
  platformDailySeries,
  platformNames,
} from '~/utils/metrics'

const { snapshots, latestByPlatform, loaded, latestTrackTotal } = useSnapshots()
const selectedPlatform = ref<'all' | StreamingPlatform>('all')
const platforms: StreamingPlatform[] = ['spotify', 'amazon', 'youtube']

const knownStreams = computed(() => latestTrackTotal('streams'))
const knownViews = computed(() => latestTrackTotal('views'))
const followers = computed(() => {
  const values = [...latestByPlatform.value.values()]
    .map((item) => item.artist?.followers)
    .filter((value): value is number => value !== undefined)
  return values.length ? values.reduce((sum, value) => sum + value, 0) : undefined
})
const listeners = computed(() => {
  const values = [...latestByPlatform.value.values()]
    .map((item) => item.artist?.listeners)
    .filter((value): value is number => value !== undefined)
  return values.length ? values.reduce((sum, value) => sum + value, 0) : undefined
})

function growthLabel(days: number): string {
  const growth = growthForDays(snapshots.value, days)
  if (growth.delta === undefined) return 'Sem base anterior'
  const sign = growth.delta > 0 ? '+' : ''
  const rate = growth.rate === undefined ? '' : ` · ${sign}${growth.rate.toFixed(1)}%`
  return `${sign}${formatMetric(growth.delta)}${rate}`
}

const playbackChart = computed(() => {
  const points =
    selectedPlatform.value === 'all'
      ? aggregateDailyPlays(snapshots.value)
      : platformDailySeries(snapshots.value, selectedPlatform.value)
  return {
    labels: points.map((point) => point.date),
    datasets: [
      {
        label: selectedPlatform.value === 'all' ? 'Agregado conhecido' : platformNames[selectedPlatform.value],
        data: points.map((point) => point.value),
        borderColor: selectedPlatform.value === 'all' ? '#1d5138' : platformColors[selectedPlatform.value],
        backgroundColor: selectedPlatform.value === 'all' ? '#1d5138' : platformColors[selectedPlatform.value],
        tension: 0.2,
      },
    ],
  }
})

const comparisonChart = computed(() => {
  const series = new Map(platforms.map((platform) => [platform, platformDailySeries(snapshots.value, platform)]))
  const labels = [...new Set([...series.values()].flatMap((points) => points.map((point) => point.date)))].sort()
  return {
    labels,
    datasets: platforms.map((platform) => {
      const values = new Map(series.get(platform)?.map((point) => [point.date, point.value]))
      let last = 0
      return {
        label: platformNames[platform],
        data: labels.map((date) => {
          last = values.get(date) ?? last
          return last
        }),
        borderColor: platformColors[platform],
        backgroundColor: platformColors[platform],
        tension: 0.2,
      }
    }),
  }
})
</script>

<template>
  <header>
    <p class="eyebrow">Visão geral</p>
    <h1 class="page-title mt-2">Desempenho da dupla</h1>
    <p class="page-copy">Snapshots locais das plataformas. Valores ausentes permanecem em branco e não entram nos totais.</p>
  </header>

  <div v-if="loaded && snapshots.length === 0" class="empty mt-8">
    <p class="font-bold text-ink">Ainda não há snapshots neste navegador.</p>
    <p class="mt-2 text-sm">Capture dados pela extensão, exporte o JSON e importe em Configurações.</p>
    <NuxtLink to="/settings" class="button button-primary mt-4">Importar primeiro backup</NuxtLink>
  </div>

  <template v-else>
    <section class="mt-8 grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Métricas principais">
      <MetricCard label="Streams conhecidos" :value="formatMetric(knownStreams)" />
      <MetricCard label="Views conhecidas" :value="formatMetric(knownViews)" />
      <MetricCard label="Seguidores" :value="formatMetric(followers)" detail="Soma das fontes disponíveis" />
      <MetricCard label="Ouvintes" :value="formatMetric(listeners)" detail="Soma das fontes disponíveis" />
    </section>

    <section class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Crescimento">
      <MetricCard label="Crescimento em 24h" :value="growthLabel(1)" />
      <MetricCard label="Crescimento em 7 dias" :value="growthLabel(7)" />
      <MetricCard label="Crescimento em 30 dias" :value="growthLabel(30)" />
    </section>

    <section class="mt-8 grid gap-4 2xl:grid-cols-2">
      <article class="panel p-4 sm:p-5">
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="section-title">Reproduções ao longo do tempo</h2>
            <p class="text-muted mt-1 text-xs">Streams; no YouTube, views quando streams não existem.</p>
          </div>
          <label class="text-muted text-xs font-bold">
            <span class="sr-only">Filtrar plataforma</span>
            <select v-model="selectedPlatform" class="rounded-lg border border-line bg-white px-3 py-2 text-ink">
              <option value="all">Agregado</option>
              <option v-for="item in platforms" :key="item" :value="item">{{ platformNames[item] }}</option>
            </select>
          </label>
        </div>
        <DataChart type="line" :labels="playbackChart.labels" :datasets="playbackChart.datasets" />
      </article>

      <article class="panel p-4 sm:p-5">
        <h2 class="section-title">Crescimento por plataforma</h2>
        <p class="text-muted mt-1 mb-5 text-xs">Evolução comparativa dos valores absolutos conhecidos.</p>
        <DataChart type="line" :labels="comparisonChart.labels" :datasets="comparisonChart.datasets" />
      </article>
    </section>

    <section class="mt-8">
      <h2 class="section-title">Último snapshot de cada plataforma</h2>
      <div class="mt-3 grid gap-3 md:grid-cols-3">
        <article v-for="item in platforms" :key="item" class="panel p-4">
          <p class="font-bold">{{ platformNames[item] }}</p>
          <p class="text-muted mt-1 text-xs">{{ formatDate(latestByPlatform.get(item)?.capturedAt) }}</p>
          <p class="mt-4 text-xl font-extrabold">{{ formatMetric(latestByPlatform.get(item) ? knownPlays(latestByPlatform.get(item)!) : undefined) }}</p>
          <p class="text-muted text-xs">reproduções conhecidas</p>
        </article>
      </div>
    </section>
  </template>
</template>
