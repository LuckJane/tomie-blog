<template>
  <footer class="border-t border-theme-border/40 mt-16" :style="{ background: 'color-mix(in srgb, var(--bg-secondary) 60%, transparent)' }">
    <div class="max-w-6xl mx-auto px-4 py-8">
      <div class="flex flex-col md:flex-row justify-between items-center gap-4 text-[12px] text-theme-muted">
        <div class="flex items-center gap-4">
          <span style="font-family: 'JetBrains Mono', monospace;">&copy; {{ new Date().getFullYear() }} TOMIE BLOG</span>
          <router-link to="/about" class="hover:text-theme-text transition-colors">关于平台</router-link>
        </div>
        <div class="flex items-center gap-4">
          <span v-if="siteStore.config.contact">{{ siteStore.config.contact }}</span>
          <router-link to="/about" class="hover:text-theme-text transition-colors">使用规则</router-link>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { useSiteStore } from '@/store/site'
const siteStore = useSiteStore()
</script>
