<script setup lang="ts">
const route = useRoute()
const navigation = [
  { to: '/', label: 'Overview' },
  { to: '/tracks', label: 'Músicas' },
  { to: '/platforms', label: 'Plataformas' },
  { to: '/history', label: 'Histórico' },
  { to: '/settings', label: 'Configurações' },
  { to: '/docs', label: 'Documentação' },
]
</script>

<template>
  <div class="min-h-screen lg:grid lg:grid-cols-[230px_1fr]">
    <aside class="border-line bg-ink text-white lg:sticky lg:top-0 lg:h-screen">
      <div class="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-7">
        <div>
          <p class="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#e98b62]">Painel local</p>
          <p class="mt-1 text-base font-bold leading-tight">Zé Byte &amp;<br class="hidden lg:block" /> Chico Mega</p>
        </div>
        <span class="rounded-full border border-white/20 px-2 py-1 text-[10px] text-white/65">offline</span>
      </div>
      <nav class="flex gap-1 overflow-x-auto px-3 pb-4 lg:block lg:px-4" aria-label="Navegação principal">
        <NuxtLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          class="block shrink-0 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/65 hover:bg-white/8 hover:text-white lg:mb-1"
          :class="route.path === item.to || (item.to !== '/' && route.path.startsWith(item.to)) ? 'bg-white/12 text-white' : ''"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
    </aside>
    <main class="mx-auto w-full max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      <slot />
    </main>
  </div>
</template>
