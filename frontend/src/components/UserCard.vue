<template>
  <div class="bg-white rounded-lg border border-tomie-border/50 p-4 card-lift">
    <div class="flex items-center gap-3">
      <router-link :to="`/user/${user.id}`">
        <Avatar :src="user.avatar" size="lg" />
      </router-link>
      <div class="flex-1 min-w-0">
        <router-link :to="`/user/${user.id}`" class="font-medium text-tomie-dark hover:text-tomie-red transition-colors block truncate">
          {{ user.nickname || user.name }}
        </router-link>
        <p class="text-xs text-tomie-muted mt-0.5 line-clamp-1">{{ user.bio || '这个人很懒，什么都没写' }}</p>
        <div class="flex items-center gap-3 mt-1 text-xs text-tomie-muted">
          <span>关注 {{ user.followingCount || 0 }}</span>
          <span>粉丝 {{ user.followerCount || 0 }}</span>
        </div>
      </div>
      <button
        v-if="showFollowBtn && isLoggedIn"
        @click="$emit('toggleFollow')"
        class="text-xs px-3 py-1 rounded-full transition-all duration-300"
        :class="user.isFollowed ? 'border border-tomie-border text-tomie-muted hover:border-tomie-red hover:text-tomie-red' : 'bg-tomie-dark text-white hover:bg-tomie-red'"
      >
        {{ user.isFollowed ? '已关注' : '关注' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Avatar from './Avatar.vue'
import { useUserStore } from '@/store/user'

const props = defineProps({
  user: { type: Object, required: true },
  showFollowBtn: { type: Boolean, default: true }
})

defineEmits(['toggleFollow'])

const userStore = useUserStore()
const isLoggedIn = computed(() => !!userStore.token)
</script>
