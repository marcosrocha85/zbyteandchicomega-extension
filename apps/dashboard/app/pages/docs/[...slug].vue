<script setup lang="ts">
const route = useRoute()
const { data: page } = await useAsyncData(`doc-${route.path}`, () => queryCollection('docs').path(route.path).first())
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Documento não encontrado' })
</script>

<template>
  <NuxtLink to="/docs" class="text-sm font-bold text-brand hover:underline">← Documentação</NuxtLink>
  <article class="prose mt-6"><ContentRenderer v-if="page" :value="page" /></article>
</template>
