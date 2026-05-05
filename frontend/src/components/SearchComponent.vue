<template>
  <div class="relative">
    <div class="flex items-center">
      <input
        v-model="query"
        @keyup.enter="handleSearch"
        type="text"
        :placeholder="placeholder"
        class="input-field !pr-10"
      />
      <button @click="handleSearch" class="absolute right-3 text-theme-muted hover:text-theme-accent transition-colors shimmer-btn">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '搜索博客...' }
})

const emit = defineEmits(['update:modelValue', 'search'])

const query = ref(props.modelValue)

function handleSearch() {
  emit('update:modelValue', query.value)
  emit('search', query.value)
}
</script>
