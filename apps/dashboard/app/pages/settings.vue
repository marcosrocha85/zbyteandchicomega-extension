<script setup lang="ts">
const { snapshots, importJson, exportJson } = useSnapshots()
const input = ref<HTMLInputElement>()
const status = ref('')
const error = ref(false)

async function handleImport() {
  const file = input.value?.files?.[0]
  if (!file) return
  try {
    const count = await importJson(await file.text())
    status.value = `${count} snapshots processados com sucesso.`
    error.value = false
  } catch (cause) {
    status.value = cause instanceof Error ? cause.message : 'Falha ao importar o backup.'
    error.value = true
  } finally {
    if (input.value) input.value.value = ''
  }
}

async function handleExport() {
  const blob = new Blob([await exportJson()], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `zbm-dashboard-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
  status.value = `${snapshots.value.length} snapshots exportados.`
  error.value = false
}
</script>

<template>
  <header>
    <p class="eyebrow">Configurações</p>
    <h1 class="page-title mt-2">Dados locais</h1>
    <p class="page-copy">A extensão e este dashboard possuem origens diferentes. Use o backup JSON para transferir o histórico entre eles.</p>
  </header>

  <section class="mt-8 grid gap-4 lg:grid-cols-2">
    <article class="panel p-5">
      <h2 class="section-title">Importar da extensão</h2>
      <p class="text-muted mt-2 text-sm leading-relaxed">Na extensão, clique em “Exportar JSON”. Selecione esse arquivo aqui; snapshots repetidos são ignorados pelo fingerprint.</p>
      <label class="button button-primary mt-5 cursor-pointer">
        Selecionar backup JSON
        <input ref="input" type="file" class="sr-only" accept="application/json,.json" @change="handleImport" />
      </label>
    </article>
    <article class="panel p-5">
      <h2 class="section-title">Backup do dashboard</h2>
      <p class="text-muted mt-2 text-sm leading-relaxed">Exporte uma cópia completa e versionada dos {{ snapshots.length }} snapshots armazenados neste navegador.</p>
      <button class="button mt-5" type="button" @click="handleExport">Exportar backup</button>
    </article>
  </section>

  <p v-if="status" class="mt-4 rounded-lg border px-4 py-3 text-sm" :class="error ? 'border-red-200 bg-red-50 text-red-800' : 'border-green-200 bg-green-50 text-green-800'" role="status">{{ status }}</p>

  <article class="panel mt-8 p-5">
    <h2 class="section-title">Privacidade e arquitetura</h2>
    <ul class="text-muted mt-3 grid gap-2 text-sm leading-relaxed">
      <li>• Nenhum dado é enviado para servidor externo.</li>
      <li>• Cookies, tokens, senhas e credenciais não fazem parte dos snapshots.</li>
      <li>• O repositório IndexedDB implementa um contrato substituível por API/MySQL no futuro.</li>
      <li>• Datas são persistidas em ISO 8601 UTC e convertidas apenas para exibição.</li>
    </ul>
  </article>
</template>
