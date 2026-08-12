<script setup lang="ts">
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LineController,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartDataset,
} from 'chart.js'

const props = defineProps<{
  type: 'line' | 'bar'
  labels: string[]
  datasets: ChartDataset<'line' | 'bar', number[]>[]
}>()

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  Legend,
  LineController,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
)

const canvas = ref<HTMLCanvasElement>()
let chart: Chart<'line' | 'bar', number[], string> | undefined

function draw() {
  if (!canvas.value) return
  chart?.destroy()
  chart = new Chart<'line' | 'bar', number[], string>(canvas.value, {
    type: props.type,
    data: { labels: props.labels, datasets: props.datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } },
        y: { beginAtZero: true, ticks: { precision: 0 } },
      },
    },
  })
}

onMounted(draw)
watch(() => [props.type, props.labels, props.datasets], draw, { deep: true })
onBeforeUnmount(() => chart?.destroy())
</script>

<template>
  <div class="chart-shell"><canvas ref="canvas" /></div>
</template>
