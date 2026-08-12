import type { StreamingSnapshot } from '@zbm/domain'
import { supportedPlatform } from '@zbm/platform-adapters'
import { IndexedDbSnapshotRepository, StorageGateway } from '@zbm/storage'
import browser from 'webextension-polyfill'
import './popup.css'

interface CaptureResponse {
  ok: boolean
  snapshot?: StreamingSnapshot
  error?: string
}

const repository = new IndexedDbSnapshotRepository()
const gateway = new StorageGateway(repository)
const captureButton = document.querySelector<HTMLButtonElement>('#capture')!
const exportButton = document.querySelector<HTMLButtonElement>('#export')!
const importButton = document.querySelector<HTMLButtonElement>('#import')!
const importFile = document.querySelector<HTMLInputElement>('#import-file')!
const dashboardButton = document.querySelector<HTMLButtonElement>('#dashboard')!
const status = document.querySelector<HTMLElement>('#status')!
const platform = document.querySelector<HTMLElement>('#platform')!

let activeTabId: number | undefined

function setStatus(message: string, kind: 'normal' | 'success' | 'error' = 'normal') {
  status.textContent = message
  status.dataset.kind = kind
}

function platformName(url: URL): string {
  if (url.hostname === 'artists.spotify.com') return 'Spotify for Artists'
  if (url.hostname === 'artists.amazonmusic.com') return 'Amazon Music for Artists'
  if (url.hostname === 'studio.youtube.com') return 'YouTube Studio'
  return 'Página não suportada'
}

async function initialize() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
  activeTabId = tab?.id
  if (!tab?.url) {
    platform.textContent = 'Não foi possível ler a aba atual.'
    return
  }
  const url = new URL(tab.url)
  platform.textContent = platformName(url)
  captureButton.disabled = !supportedPlatform(url) || activeTabId === undefined
  if (captureButton.disabled) setStatus('Abra a área de analytics de uma plataforma suportada.')
}

captureButton.addEventListener('click', async () => {
  if (activeTabId === undefined) return
  captureButton.disabled = true
  setStatus('Lendo apenas as métricas visíveis nesta página…')
  try {
    const response = (await browser.tabs.sendMessage(activeTabId, {
      type: 'CAPTURE_METRICS',
    })) as CaptureResponse
    if (!response.ok || !response.snapshot) throw new Error(response.error ?? 'A captura não retornou dados.')
    await gateway.save(response.snapshot)
    const label = response.snapshot.tracks.length === 1 ? 'música' : 'músicas'
    setStatus(`Snapshot salvo com ${response.snapshot.tracks.length} ${label}.`, 'success')
  } catch (error) {
    setStatus(
      error instanceof Error
        ? error.message
        : 'Não foi possível capturar. Recarregue a página e tente novamente.',
      'error',
    )
  } finally {
    captureButton.disabled = false
  }
})

exportButton.addEventListener('click', async () => {
  const data = await gateway.export()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `zbm-metricas-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
  setStatus(`${data.snapshots.length} snapshots exportados.`, 'success')
})

importButton.addEventListener('click', () => importFile.click())
importFile.addEventListener('change', async () => {
  const file = importFile.files?.[0]
  if (!file) return
  try {
    const count = await gateway.import(await file.text())
    setStatus(`${count} snapshots processados no histórico local.`, 'success')
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Não foi possível importar o arquivo.', 'error')
  } finally {
    importFile.value = ''
  }
})

dashboardButton.addEventListener('click', () => browser.tabs.create({ url: 'http://127.0.0.1:3000' }))

void initialize()
