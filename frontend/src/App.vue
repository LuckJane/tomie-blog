<template>
  <router-view v-slot="{ Component }">
    <transition name="page-fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { useAdminStore } from '@/store/admin'
import { useThemeStore } from '@/store/theme'

const userStore = useUserStore()
const adminStore = useAdminStore()
const themeStore = useThemeStore()

onMounted(() => {
  userStore.initFromStorage()
  adminStore.initFromStorage()
  themeStore.init()
})
</script>
