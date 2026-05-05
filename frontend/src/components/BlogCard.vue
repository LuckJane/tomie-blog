<template>
  <div class="card shimmer-target cursor-pointer group" @click="$router.push(`/blog/${blog.id}`)">
    <!-- Cover -->
    <div v-if="blog.cover" class="aspect-video overflow-hidden rounded-t-[7px]">
      <img
        :src="blog.cover"
        :alt="blog.title"
        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
    </div>

    <div class="p-4">
      <!-- Meta -->
      <div class="flex items-center gap-2 text-[11px] text-theme-muted mb-2">
        <span v-if="blog.category" class="tag text-[10px] !py-0.5 !px-2">{{ blog.category }}</span>
        <span>{{ formatDate(blog.createdAt) }}</span>
      </div>

      <!-- Title -->
      <h3 class="text-[14px] font-semibold text-theme-text mb-1.5 line-clamp-2 group-hover:text-theme-accent transition-colors duration-200" style="letter-spacing: -0.01em;">
        {{ blog.title }}
      </h3>

      <!-- Summary -->
      <p class="text-[12px] text-theme-secondary line-clamp-2 mb-3 leading-relaxed">{{ blog.summary }}</p>

      <!-- Footer -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5" @click.stop>
          <router-link :to="`/user/${blog.userId}`" class="flex items-center gap-1.5">
            <Avatar :src="blog.userAvatar" size="xs" />
            <span class="text-[11px] text-theme-muted hover:text-theme-text transition-colors">{{ blog.userName }}</span>
          </router-link>
        </div>
        <div class="flex items-center gap-3 text-[11px] text-theme-muted">
          <span class="flex items-center gap-1">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            {{ blog.likes || 0 }}
          </span>
          <span class="flex items-center gap-1">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
            {{ blog.comments || 0 }}
          </span>
        </div>
      </div>

      <!-- Tags -->
      <div v-if="blog.tags && blog.tags.length" class="flex flex-wrap gap-1 mt-2.5" @click.stop>
        <span
          v-for="tag in blog.tags" :key="tag.id || tag"
          class="text-[10px] px-1.5 py-0.5 text-theme-accent/80 hover:text-theme-accent transition-colors cursor-pointer"
          @click="$router.push(`/tag/${tag.id || tag}`)"
        >
          #{{ tag.name || tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import Avatar from './Avatar.vue'

defineProps({
  blog: { type: Object, required: true }
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
</script>
