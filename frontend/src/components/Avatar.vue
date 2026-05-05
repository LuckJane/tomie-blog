<template>
  <div
    class="relative inline-block cursor-pointer shimmer-target"
    @mouseenter="onHover(true)"
    @mouseleave="onHover(false)"
  >
    <div
      class="rounded-full overflow-hidden border border-theme-border/60 transition-all duration-300"
      :class="sizeClass"
      :style="{ transform: shaking ? `rotate(${shakeDeg}deg) scale(1.02)` : '', filter: shaking ? `brightness(${1 + shakeOpacity * 0.06})` : '' }"
    >
      <img :src="src || defaultAvatar" alt="avatar" class="w-full h-full object-cover" />
    </div>
    <!-- RGB ghost on hover -->
    <div
      v-if="shaking"
      class="absolute inset-0 rounded-full pointer-events-none transition-opacity duration-200"
      :style="{
        boxShadow: `${shakeDeg * 0.5}px 0 0 rgba(99,102,241,0.12), ${-shakeDeg * 0.5}px 0 0 rgba(168,85,247,0.1)`,
        opacity: shakeOpacity * 0.5
      }"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  size: { type: String, default: 'md' }
})

const shaking = ref(false)
const shakeDeg = ref(0)
const shakeOpacity = ref(0)
let shakeTimer = null

const sizeClass = computed(() => {
  const map = { xs: 'w-6 h-6', sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-14 h-14', xl: 'w-20 h-20' }
  return map[props.size] || map.md
})

const defaultAvatar = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect fill="%23e5e5e5" width="40" height="40"/><text x="50%" y="55%" text-anchor="middle" fill="%23999" font-size="14" font-family="sans-serif">U</text></svg>'

function onHover(state) {
  if (state) {
    shaking.value = true
    let step = 0
    shakeTimer = setInterval(() => {
      step++
      // Elastic damping sine wave
      const decay = Math.exp(-step * 0.15)
      shakeDeg.value = Math.sin(step * 0.9) * 1.5 * decay
      shakeOpacity.value = Math.abs(Math.sin(step * 0.6)) * decay
      if (step > 18) {
        clearInterval(shakeTimer)
        shaking.value = false
        shakeDeg.value = 0
        shakeOpacity.value = 0
      }
    }, 45)
  } else {
    clearInterval(shakeTimer)
    shaking.value = false
    shakeDeg.value = 0
    shakeOpacity.value = 0
  }
}
</script>
