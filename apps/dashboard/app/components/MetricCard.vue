<script setup lang="ts">
defineProps<{ label: string; value: string; detail?: string }>()
</script>

<template>
  <article class="panel p-4 sm:p-5">
    <p class="text-muted text-xs font-bold uppercase tracking-[.08em]">{{ label }}</p>
    <p class="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{{ value }}</p>
    <p v-if="detail" class="text-muted mt-1 text-xs">{{ detail }}</p>
  </article>
</template>
