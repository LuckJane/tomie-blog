<template>
  <header class="sticky top-0 z-50 border-b border-theme-border/50" :style="{ background: 'color-mix(in srgb, var(--bg-primary) 85%, transparent)', backdropFilter: 'blur(12px)' }">
    <div class="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
      <!-- Left: Logo -->
      <div class="flex items-center gap-6">
        <router-link to="/" class="text-[15px] font-semibold tracking-tight text-theme-text shimmer-title" style="font-family: 'JetBrains Mono', monospace;">
          TOMIE BLOG
        </router-link>
        <nav class="hidden md:flex items-center gap-5">
          <router-link
            v-for="item in navItems" :key="item.path"
            :to="item.path"
            class="text-[13px] text-theme-muted hover:text-theme-text transition-colors duration-200 relative group shimmer-btn"
          >
            {{ item.label }}
            <span class="absolute -bottom-1 left-0 w-0 h-px bg-theme-accent transition-all duration-300 group-hover:w-full"></span>
          </router-link>
        </nav>
      </div>

      <!-- Right: Search + Theme + User -->
      <div class="flex items-center gap-3">
        <!-- Search -->
        <div class="hidden sm:block relative">
          <input
            v-model="searchQuery"
            @keyup.enter="handleSearch"
            type="text"
            placeholder="搜索..."
            class="w-40 lg:w-52 px-3 py-1.5 text-[12px] text-theme-text bg-theme-input border border-theme-border/60 rounded-md focus:outline-none focus:border-theme-accent focus:ring-2 focus:ring-theme-accent/15 transition-all duration-200 placeholder:text-theme-muted"
          />
        </div>

        <!-- Theme Toggle -->
        <button @click="themeStore.toggle()" class="w-8 h-8 flex items-center justify-center rounded-md border border-theme-border/60 text-theme-muted hover:text-theme-accent hover:border-theme-accent transition-all duration-200 shimmer-btn" :title="themeStore.isDark ? '切换亮色' : '切换暗色'">
          <svg v-if="themeStore.isDark" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
          <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
        </button>

        <!-- User -->
        <template v-if="userStore.token">
          <router-link v-if="userStore.userInfo?.role === 'admin'" to="/admin" class="text-[12px] text-theme-muted hover:text-theme-accent transition-colors shimmer-btn px-2 py-1 rounded border border-theme-border/40">
            管理后台
          </router-link>
          <router-link to="/user-dashboard/profile" class="w-7 h-7 rounded-full overflow-hidden border border-theme-border shimmer-target">
            <img :src="userStore.userInfo?.avatar || defaultAvatar" alt="avatar" class="w-full h-full object-cover" />
          </router-link>
          <button @click="handleLogout" class="text-[11px] text-theme-muted hover:text-theme-danger transition-colors shimmer-btn">退出</button>
        </template>
        <template v-else>
          <router-link to="/login" class="text-[12px] text-theme-muted hover:text-theme-text transition-colors shimmer-btn">登录</router-link>
          <router-link to="/register" class="btn-primary text-[12px] !px-3 !py-1.5">注册</router-link>
        </template>

        <!-- Mobile Menu -->
        <button @click="mobileMenuOpen = !mobileMenuOpen" class="md:hidden w-7 h-7 flex items-center justify-center text-theme-muted">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
      </div>
    </div>

    <!-- Mobile Nav -->
    <transition name="page-fade">
      <div v-if="mobileMenuOpen" class="md:hidden border-t border-theme-border/30 px-4 py-3 space-y-2" :style="{ background: 'var(--bg-primary)' }">
        <router-link v-for="item in navItems" :key="item.path" :to="item.path" @click="mobileMenuOpen = false" class="block py-1.5 text-[13px] text-theme-muted hover:text-theme-text transition-colors">
          {{ item.label }}
        </router-link>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { useThemeStore } from '@/store/theme'

const router = useRouter()
const userStore = useUserStore()
const themeStore = useThemeStore()

const searchQuery = ref('')
const mobileMenuOpen = ref(false)
const defaultAvatar = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect fill="%23e5e5e5" width="40" height="40"/><text x="50%" y="55%" text-anchor="middle" fill="%23999" font-size="14" font-family="sans-serif">U</text></svg>'

const navItems = [
  { path: '/blogs', label: '博客' },
  { path: '/category', label: '分类' },
  { path: '/tag', label: '标签' },
  { path: '/about', label: '关于' }
]

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push({ path: '/blogs', query: { search: searchQuery.value.trim() } })
  }
}

function handleLogout() {
  userStore.logout()
  router.push('/')
}
</script>
