<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-4xl mx-auto px-4 py-8">
      <div v-if="user" class="card p-6 mb-8 shimmer-target">
        <div class="flex items-start gap-4">
          <Avatar :src="user.avatar" size="xl" />
          <div class="flex-1">
            <h1 class="text-xl font-bold text-theme-text shimmer-title" style="letter-spacing: -0.02em;">{{ user.nickname || user.name }}</h1>
            <p class="text-[13px] text-theme-muted mt-1">{{ user.bio || '这个人很懒，什么都没写' }}</p>
            <div class="flex items-center gap-4 mt-3 text-[12px] text-theme-muted">
              <span>关注 {{ user.followingCount || 0 }}</span>
              <span>粉丝 {{ user.followerCount || 0 }}</span>
              <span>博客 {{ user.blogCount || 0 }}</span>
            </div>
          </div>
          <button
            v-if="userStore.token && user.id !== userStore.userInfo?.id"
            @click="toggleFollow"
            class="shrink-0"
            :class="user.isFollowed ? 'btn-secondary text-[12px]' : 'btn-primary text-[12px]'"
          >
            {{ user.isFollowed ? '已关注' : '关注' }}
          </button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-4 mb-6 border-b border-theme-border/30">
        <button
          v-for="tab in tabs" :key="tab.key"
          @click="activeTab = tab.key"
          class="pb-2 text-[13px] transition-colors border-b-2"
          :class="activeTab === tab.key ? 'border-theme-accent text-theme-text font-medium' : 'border-transparent text-theme-muted hover:text-theme-text'"
        >{{ tab.label }}</button>
      </div>

      <div v-if="activeTab === 'blogs'">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BlogCard v-for="blog in blogs" :key="blog.id" :blog="blog" />
        </div>
        <div v-if="!blogs.length" class="text-center text-theme-muted py-8 text-[13px]">暂无博客</div>
        <Pagination :current="page" :total="total" :pageSize="pageSize" @change="handlePageChange" />
      </div>

      <div v-if="activeTab === 'following'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UserCard v-for="u in following" :key="u.id" :user="u" @toggleFollow="toggleFollowUser(u)" />
        <div v-if="!following.length" class="text-center text-theme-muted py-8 text-[13px] col-span-2">暂无关注</div>
      </div>

      <div v-if="activeTab === 'followers'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UserCard v-for="u in followers" :key="u.id" :user="u" @toggleFollow="toggleFollowUser(u)" />
        <div v-if="!followers.length" class="text-center text-theme-muted py-8 text-[13px] col-span-2">暂无粉丝</div>
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import Avatar from '@/components/Avatar.vue'
import BlogCard from '@/components/BlogCard.vue'
import UserCard from '@/components/UserCard.vue'
import Pagination from '@/components/Pagination.vue'
import { useUserStore } from '@/store/user'
import request from '@/utils/request'

const route = useRoute()
const userStore = useUserStore()
const user = ref(null)
const blogs = ref([])
const following = ref([])
const followers = ref([])
const activeTab = ref('blogs')
const page = ref(1)
const total = ref(0)
const pageSize = 10
const tabs = [{ key: 'blogs', label: '博客' }, { key: 'following', label: '关注' }, { key: 'followers', label: '粉丝' }]

onMounted(() => { loadUser() })
watch(() => route.params.id, () => { loadUser() })

async function loadUser() {
  try { const res = await request.get(`/user/${route.params.id}`); user.value = res.data; loadBlogs() } catch (e) { /* ignore */ }
}
async function loadBlogs() {
  try { const res = await request.get(`/user/${route.params.id}/blogs`, { params: { page: page.value, pageSize } }); blogs.value = res.data?.list || []; total.value = res.data?.total || 0 } catch (e) { /* ignore */ }
}
async function loadFollowing() { try { const res = await request.get(`/user/${route.params.id}/following`); following.value = res.data || [] } catch (e) { /* ignore */ } }
async function loadFollowers() { try { const res = await request.get(`/user/${route.params.id}/followers`); followers.value = res.data || [] } catch (e) { /* ignore */ } }

watch(activeTab, (tab) => {
  if (tab === 'following') loadFollowing()
  else if (tab === 'followers') loadFollowers()
  else if (tab === 'blogs') loadBlogs()
})

async function toggleFollow() { if (!userStore.token) return; try { await request.post(`/user/${user.value.id}/follow`); user.value.isFollowed = !user.value.isFollowed } catch (e) { /* ignore */ } }
async function toggleFollowUser(u) { try { await request.post(`/user/${u.id}/follow`); u.isFollowed = !u.isFollowed } catch (e) { /* ignore */ } }
function handlePageChange(p) { page.value = p; loadBlogs() }
</script>
