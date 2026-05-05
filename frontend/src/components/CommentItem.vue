<template>
  <div class="py-3 border-b border-theme-border/30 last:border-0">
    <div class="flex gap-3">
      <router-link :to="`/user/${comment.userId}`">
        <Avatar :src="comment.userAvatar" size="sm" />
      </router-link>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-1">
          <router-link :to="`/user/${comment.userId}`" class="text-[13px] font-medium text-theme-text hover:text-theme-accent transition-colors">
            {{ comment.userName }}
          </router-link>
          <span class="text-[11px] text-theme-muted">{{ formatDate(comment.createdAt) }}</span>
        </div>
        <p class="text-[13px] text-theme-secondary leading-relaxed">{{ comment.content }}</p>
        <div class="flex items-center gap-4 mt-2 text-[11px] text-theme-muted">
          <button @click="$emit('like', comment.id)" class="hover:text-theme-accent transition-colors flex items-center gap-1 shimmer-btn">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            {{ comment.likes || 0 }}
          </button>
          <button @click="$emit('reply', comment)" class="hover:text-theme-accent transition-colors shimmer-btn">回复</button>
          <button
            v-if="canDeleteComment"
            @click="$emit('delete', comment.id)"
            class="hover:text-theme-danger transition-colors shimmer-btn"
          >删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Avatar from './Avatar.vue'
import { useUserStore } from '@/store/user'
import { useAdminStore } from '@/store/admin'

const props = defineProps({
  comment: { type: Object, required: true }
})

defineEmits(['like', 'reply', 'delete'])

const userStore = useUserStore()
const adminStore = useAdminStore()

const canDeleteComment = computed(() => {
  return (userStore.userInfo?.id === props.comment.userId) || adminStore.token
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
</script>
