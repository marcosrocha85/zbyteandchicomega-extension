<script setup lang="ts">
const { data: docs } = await useAsyncData('docs-navigation', () => queryCollection('docs').order('order', 'ASC').all())
</script>

<template>
  <header>
    <p class="eyebrow">Documentação</p>
    <h1 class="page-title mt-2">Como funciona</h1>
    <p class="page-copy">Guias locais para captura, persistência e manutenção das plataformas.</p>
  </header>
  <div class="mt-8 grid gap-3 sm:grid-cols-2">
    <NuxtLink v-for="doc in docs" :key="doc.path" :to="doc.path" class="panel block p-5 hover:border-[#87958b]">
      <h2 class="font-extrabold">{{ doc.title }}</h2><p class="text-muted mt-2 text-sm leading-relaxed">{{ doc.description }}</p>
    </NuxtLink>
  </div>
</template>
