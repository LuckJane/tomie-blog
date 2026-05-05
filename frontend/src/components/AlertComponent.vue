<template>
  <transition name="alert-slide">
    <div
      v-if="visible"
      class="fixed top-4 right-4 z-50 px-4 py-3 rounded-md text-[13px] max-w-sm border"
      :class="type === 'success' ? 'bg-theme-card border-theme-border text-theme-text' : 'bg-theme-card border-theme-danger/30 text-theme-danger'"
      style="box-shadow: var(--shadow-lg);"
    >
      <div class="flex items-center gap-2">
        <svg v-if="type === 'success'" class="w-4 h-4 text-theme-success shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <svg v-else class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        <span>{{ message }}</span>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  message: { type: String, default: '' },
  type: { type: String, default: 'success' },
  duration: { type: Number, default: 3000 }
})

const visible = ref(false)
let timer = null

watch(() => props.message, (val) => {
  if (val) {
    visible.value = true
    clearTimeout(timer)
    timer = setTimeout(() => { visible.value = false }, props.duration)
  }
})
</script>

<style scoped>
.alert-slide-enter-active { animation: slideInRight 0.3s ease-out; }
.alert-slide-leave-active { animation: slideOutRight 0.25s ease-in; }
@keyframes slideInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
@keyframes slideOutRight { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(20px); } }
</style>
