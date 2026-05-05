<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-4xl mx-auto px-4 py-8">
      <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">FOLLOWS</h1>
      <div class="flex gap-4 mb-6 border-b border-theme-border/30">
        <button v-for="tab in tabs" :key="tab.key" @click="activeTab = tab.key" class="pb-2 text-[13px] transition-colors border-b-2" :class="activeTab === tab.key ? 'border-theme-accent text-theme-text font-medium' : 'border-transparent text-theme-muted hover:text-theme-text'">{{ tab.label }}</button>
      </div>
      <div v-if="activeTab === 'following'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UserCard v-for="u in following" :key="u.id" :user="u" @toggleFollow="toggleFollow(u)" />
        <div v-if="!following.length" class="text-center text-theme-muted py-8 text-[13px] col-span-2">暂无关注</div>
      </div>
      <div v-if="activeTab === 'followers'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UserCard v-for="u in followers" :key="u.id" :user="u" @toggleFollow="toggleFollow(u)" />
        <div v-if="!followers.length" class="text-center text-theme-muted py-8 text-[13px] col-span-2">暂无粉丝</div>
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import UserCard from '@/components/UserCard.vue'
import request from '@/utils/request'

const activeTab = ref('following')
const following = ref([])
const followers = ref([])
const tabs = [{ key: 'following', label: '关注' }, { key: 'followers', label: '粉丝' }]

onMounted(() => { loadFollowing(); loadFollowers() })

async function loadFollowing() { try { const res = await request.get('/user/following'); following.value = res.data || [] } catch (e) { /* ignore */ } }
async function loadFollowers() { try { const res = await request.get('/user/followers'); followers.value = res.data || [] } catch (e) { /* ignore */ } }
async function toggleFollow(u) { try { await request.post(`/user/${u.id}/follow`); u.isFollowed = !u.isFollowed; loadFollowing(); loadFollowers() } catch (e) { /* ignore */ } }
</script>
