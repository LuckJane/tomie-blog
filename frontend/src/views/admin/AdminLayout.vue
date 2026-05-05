<template>
  <div class="min-h-screen bg-tomie-bg animate-fade-in">
    <!-- Top bar -->
    <header class="sticky top-0 z-50 bg-tomie-dark text-white">
      <div class="flex items-center justify-between px-4 h-12">
        <div class="flex items-center gap-3">
          <button @click="sidebarOpen = !sidebarOpen" class="md:hidden">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span class="text-sm font-medium">{{ siteStore.config.title || 'Tomie Blog' }} - 管理后台</span>
        </div>
        <div class="flex items-center gap-3">
          <router-link to="/" class="text-xs text-white/60 hover:text-white transition-colors">前台首页</router-link>
          <button @click="handleLogout" class="text-xs text-white/60 hover:text-white transition-colors">退出登录</button>
        </div>
      </div>
    </header>

    <div class="flex">
      <!-- Sidebar -->
      <aside
        class="fixed md:sticky top-12 left-0 z-40 w-48 h-[calc(100vh-48px)] bg-white border-r border-tomie-border/50 transition-transform duration-300"
        :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
      >
        <nav class="py-4">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="flex items-center gap-2 px-4 py-2.5 text-sm text-tomie-muted hover:text-tomie-dark hover:bg-tomie-paper transition-colors"
            :class="{ 'text-tomie-red bg-tomie-paper border-r-2 border-tomie-red': isActive(item.path) }"
            @click="sidebarOpen = false"
          >
            {{ item.label }}
          </router-link>
        </nav>
      </aside>

      <!-- Main content -->
      <main class="flex-1 min-w-0 p-6">
        <router-view />
      </main>
    </div>

    <!-- Overlay -->
    <div v-if="sidebarOpen" class="fixed inset-0 z-30 bg-black/30 md:hidden" @click="sidebarOpen = false"></div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAdminStore } from '@/store/admin'
import { useSiteStore } from '@/store/site'

const router = useRouter()
const route = useRoute()
const adminStore = useAdminStore()
const siteStore = useSiteStore()
const sidebarOpen = ref(false)

siteStore.fetchConfig()

const navItems = [
  { path: '/admin', label: '数据统计' },
  { path: '/admin/blogs', label: '博客管理' },
  { path: '/admin/users', label: '用户管理' },
  { path: '/admin/comments', label: '评论管理' },
  { path: '/admin/categories-tags', label: '分类/标签' },
  { path: '/admin/config', label: '基础配置' }
]

function isActive(path) {
  return route.path === path
}

function handleLogout() {
  adminStore.logout()
  router.push('/admin/login')
}
</script>
