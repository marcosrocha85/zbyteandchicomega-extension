<script setup lang="ts">
import { aggregateTrackMetrics } from '@zbm/domain'
import { formatMetric } from '~/utils/metrics'

const { snapshots, loaded } = useSnapshots()
const tracks = computed(() => aggregateTrackMetrics(snapshots.value))
const chart = computed(() => ({
  labels: tracks.value.slice(0, 12).map((track) => track.trackName),
  datasets: [
    { label: 'Streams', data: tracks.value.slice(0, 12).map((track) => track.streams ?? 0), backgroundColor: '#168448' },
    { label: 'Views', data: tracks.value.slice(0, 12).map((track) => track.views ?? 0), backgroundColor: '#c43b35' },
    { label: 'Ouvintes', data: tracks.value.slice(0, 12).map((track) => track.listeners ?? 0), backgroundColor: '#3978c5' },
  ],
}))
</script>

<template>
  <header>
    <p class="eyebrow">Músicas</p>
    <h1 class="page-title mt-2">Performance por faixa</h1>
    <p class="page-copy">A agregação usa ISRC quando disponível; depois, o ID da plataforma ou título e artista.</p>
  </header>

  <div v-if="loaded && tracks.length === 0" class="empty mt-8">Nenhuma música encontrada nos snapshots importados.</div>
  <template v-else>
    <article class="panel mt-8 p-4 sm:p-5">
      <h2 class="section-title">Comparativo das principais músicas</h2>
      <p class="text-muted mt-1 mb-5 text-xs">Último snapshot de cada plataforma, sem somar o histórico.</p>
      <DataChart type="bar" :labels="chart.labels" :datasets="chart.datasets" />
    </article>

    <div class="panel mt-4 overflow-x-auto">
      <table class="w-full min-w-[700px] border-collapse text-left text-sm">
        <thead class="border-b border-line bg-[#f0f0e9] text-xs uppercase tracking-wide text-muted">
          <tr><th class="px-4 py-3">Música</th><th class="px-4 py-3">Streams</th><th class="px-4 py-3">Views</th><th class="px-4 py-3">Ouvintes</th><th class="px-4 py-3">Likes</th><th class="px-4 py-3">Saves</th></tr>
        </thead>
        <tbody>
          <tr v-for="track in tracks" :key="track.identity" class="border-b border-line last:border-0">
            <td class="px-4 py-3 font-bold">{{ track.trackName }}<span v-if="track.artist" class="block text-xs font-normal text-muted">{{ track.artist }}</span></td>
            <td class="px-4 py-3">{{ formatMetric(track.streams) }}</td>
            <td class="px-4 py-3">{{ formatMetric(track.views) }}</td>
            <td class="px-4 py-3">{{ formatMetric(track.listeners) }}</td>
            <td class="px-4 py-3">{{ formatMetric(track.likes) }}</td>
            <td class="px-4 py-3">{{ formatMetric(track.saves) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
</template>
