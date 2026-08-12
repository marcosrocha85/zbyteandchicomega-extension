import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-08-12',
  devtools: { enabled: false },
  modules: ['@nuxt/content'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Métricas — Zé Byte e Chico Mega',
      meta: [
        {
          name: 'description',
          content: 'Dashboard local de métricas de streaming de Zé Byte e Chico Mega.',
        },
      ],
    },
  },
})
