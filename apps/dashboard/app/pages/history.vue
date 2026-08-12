<script setup lang="ts">
import { calculateDelta } from '@zbm/domain'
import { aggregateDailyPlays, formatDate, formatMetric, platformNames } from '~/utils/metrics'

const { snapshots, loaded } = useSnapshots()
const sorted = computed(() => [...snapshots.value].sort((a, b) => b.capturedAt.localeCompare(a.capturedAt)))
const daily = computed(() => aggregateDailyPlays(snapshots.value))
const dailyGrowthChart = computed(() => ({
  labels: daily.value.slice(1).map((point) => point.date),
  datasets: [
    {
      label: 'Crescimento diário',
      data: daily.value.slice(1).map((point, index) => calculateDelta(point.value, daily.value[index]?.value) ?? 0),
      backgroundColor: '#1d5138',
    },
  ],
}))
</script>

<template>
  <header>
    <p class="eyebrow">Histórico</p>
    <h1 class="page-title mt-2">Snapshots capturados</h1>
    <p class="page-copy">Os deltas são calculados a partir dos valores absolutos; nunca substituem os dados capturados.</p>
  </header>

  <div v-if="loaded && snapshots.length === 0" class="empty mt-8">O histórico aparecerá após a primeira importação.</div>
  <template v-else>
    <article class="panel mt-8 p-4 sm:p-5">
      <h2 class="section-title">Crescimento diário</h2>
      <p class="text-muted mt-1 mb-5 text-xs">Diferença entre o total agregado conhecido de dois dias consecutivos.</p>
      <DataChart type="bar" :labels="dailyGrowthChart.labels" :datasets="dailyGrowthChart.datasets" />
    </article>

    <div class="panel mt-4 overflow-x-auto">
      <table class="w-full min-w-[650px] border-collapse text-left text-sm">
        <thead class="border-b border-line bg-[#f0f0e9] text-xs uppercase tracking-wide text-muted"><tr><th class="px-4 py-3">Capturado em</th><th class="px-4 py-3">Plataforma</th><th class="px-4 py-3">Músicas</th><th class="px-4 py-3">ID</th></tr></thead>
        <tbody>
          <tr v-for="snapshot in sorted" :key="snapshot.id" class="border-b border-line last:border-0">
            <td class="px-4 py-3">{{ formatDate(snapshot.capturedAt) }}</td>
            <td class="px-4 py-3 font-bold">{{ platformNames[snapshot.platform] }}</td>
            <td class="px-4 py-3">{{ formatMetric(snapshot.tracks.length) }}</td>
            <td class="max-w-56 truncate px-4 py-3 font-mono text-xs text-muted" :title="snapshot.id">{{ snapshot.id }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
</template>
