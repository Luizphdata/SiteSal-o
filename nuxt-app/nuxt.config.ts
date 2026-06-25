// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Modules — order matters: @nuxt/ui first (auto-registers @nuxt/fonts, @nuxt/icon, @nuxtjs/color-mode)
  modules: [
    '@nuxt/ui',       // Tailwind v4 + Reka UI; auto-registers fonts/icon/color-mode
    '@nuxt/image',    // IPX image optimization
    '@nuxtjs/seo',    // sitemap + robots + schema-org + OG
    // nuxt-auth-utils → Phase 5 only
  ],

  // CSS entry — ~ resolves to app/ (Nuxt 4 srcDir)
  css: ['~/assets/css/main.css'],

  // Route rendering strategy
  routeRules: {
    '/': { swr: 600 },              // SSR + 10-min SWR cache; DB content in HTML for SEO
    '/admin/**': { ssr: false },    // SPA — no server render, no SEO needed
    '/api/admin/**': { robots: false }, // never indexed by @nuxtjs/seo
  },

  // Server-only runtime config (DB creds never reach the client bundle — ASVS V14)
  runtimeConfig: {
    databaseUrl: '',    // NUXT_DATABASE_URL
    dbHost: 'localhost', // NUXT_DB_HOST
    dbPort: '3306',     // NUXT_DB_PORT
    dbUser: '',         // NUXT_DB_USER
    dbPassword: '',     // NUXT_DB_PASSWORD
    dbName: '',         // NUXT_DB_NAME
    // NOTE: no public: {} block — all DB config is private
  },

  // Nitro deploy preset — Hostinger managed Node.js target
  nitro: {
    preset: 'node-server',
  },

  // Font config (processed by @nuxt/fonts, auto-registered by @nuxt/ui)
  fonts: {
    families: [
      { name: 'Playfair Display', provider: 'google', weights: [400, 700], styles: ['normal', 'italic'] },
      { name: 'Outfit', provider: 'google', weights: [300, 400, 500, 600, 700], styles: ['normal'] },
    ],
  },

  // Image config (IPX is default; no extra config needed for Phase 1)
  image: {},

  // SEO site config for @nuxtjs/seo
  site: {
    url: 'https://yourdomain.com.br', // update with real domain in Phase 7
    name: 'Studio Daniela Patrício',
    description: 'Lash Designer em Betim/MG — Extensão de Cílios e Lash Lifting',
    defaultLocale: 'pt-BR',
  },
})
