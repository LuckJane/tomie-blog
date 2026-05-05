<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-1.5 mt-8">
    <button
      :disabled="current <= 1"
      @click="$emit('change', current - 1)"
      class="pagination-btn"
    >
      &lt;
    </button>
    <template v-for="p in visiblePages" :key="p">
      <span v-if="p === '...'" class="px-1.5 text-theme-muted text-[12px]">...</span>
      <button
        v-else
        @click="$emit('change', p)"
        class="pagination-btn"
        :class="{ active: p === current }"
      >
        {{ p }}
      </button>
    </template>
    <button
      :disabled="current >= totalPages"
      @click="$emit('change', current + 1)"
      class="pagination-btn"
    >
      &gt;
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  current: { type: Number, required: true },
  total: { type: Number, required: true },
  pageSize: { type: Number, default: 10 }
})

defineEmits(['change'])

const totalPages = computed(() => Math.ceil(props.total / props.pageSize))

const visiblePages = computed(() => {
  const pages = []
  const tp = totalPages.value
  const cp = props.current
  if (tp <= 7) {
    for (let i = 1; i <= tp; i++) pages.push(i)
  } else {
    pages.push(1)
    if (cp > 3) pages.push('...')
    for (let i = Math.max(2, cp - 1); i <= Math.min(tp - 1, cp + 1); i++) {
      pages.push(i)
    }
    if (cp < tp - 2) pages.push('...')
    pages.push(tp)
  }
  return pages
})
</script>
