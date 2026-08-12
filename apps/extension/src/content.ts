import type { StreamingSnapshot } from '@zbm/domain'
import { createPlatformAdapter } from '@zbm/platform-adapters'
import browser from 'webextension-polyfill'

interface CaptureResponse {
  ok: boolean
  snapshot?: StreamingSnapshot
  error?: string
}

browser.runtime.onMessage.addListener(async (message: unknown): Promise<CaptureResponse | undefined> => {
  if (!message || typeof message !== 'object' || (message as { type?: string }).type !== 'CAPTURE_METRICS') {
    return undefined
  }

  try {
    const adapter = createPlatformAdapter(document, new URL(window.location.href))
    if (!adapter) return { ok: false, error: 'Esta página não é suportada.' }
    const snapshot = await adapter.capture()
    if (!snapshot.artist && snapshot.tracks.length === 0) {
      return {
        ok: false,
        error: 'Nenhuma métrica visível foi encontrada. Abra uma tela de Analytics e tente novamente.',
      }
    }
    return { ok: true, snapshot }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Falha desconhecida na captura.' }
  }
})
