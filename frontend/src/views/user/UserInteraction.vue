<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-4xl mx-auto px-4 py-8">
      <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">INTERACTIONS</h1>
      <div class="flex gap-4 mb-6 border-b border-theme-border/30">
        <button v-for="tab in tabs" :key="tab.key" @click="activeTab = tab.key" class="pb-2 text-[13px] transition-colors border-b-2" :class="activeTab === tab.key ? 'border-theme-accent text-theme-text font-medium' : 'border-transparent text-theme-muted hover:text-theme-text'">{{ tab.label }}</button>
      </div>

      <div v-if="activeTab === 'comments'">
        <div v-for="comment in myComments" :key="comment.id" class="card p-4 mb-3 shimmer-target">
          <p class="text-[13px] text-theme-secondary">{{ comment.content }}</p>
          <div class="flex items-center justify-between mt-2">
            <span class="text-[11px] text-theme-muted">{{ formatDate(comment.createdAt) }}</span>
            <div class="flex items-center gap-2">
              <router-link v-if="comment.blogId" :to="`/blog/${comment.blogId}`" class="text-[11px] text-theme-muted hover:text-theme-accent transition-colors shimmer-btn">查看博客</router-link>
              <button @click="deleteComment(comment.id)" class="text-[11px] text-theme-muted hover:text-theme-danger transition-colors shimmer-btn">删除</button>
            </div>
          </div>
        </div>
        <div v-if="!myComments.length" class="text-center text-theme-muted py-8 text-[13px]">暂无评论</div>
      </div>

      <div v-if="activeTab === 'received'">
        <div v-for="comment in receivedComments" :key="comment.id" class="card p-4 mb-3 shimmer-target">
          <div class="flex items-center gap-2 mb-2">
            <Avatar :src="comment.userAvatar" size="xs" />
            <span class="text-[11px] text-theme-muted">{{ comment.userName }} 评论了你的博客</span>
          </div>
          <p class="text-[13px] text-theme-secondary">{{ comment.content }}</p>
          <div class="flex items-center justify-between mt-2">
            <span class="text-[11px] text-theme-muted">{{ formatDate(comment.createdAt) }}</span>
            <router-link v-if="comment.blogId" :to="`/blog/${comment.blogId}`" class="text-[11px] text-theme-muted hover:text-theme-accent transition-colors shimmer-btn">查看博客</router-link>
          </div>
        </div>
        <div v-if="!receivedComments.length" class="text-center text-theme-muted py-8 text-[13px]">暂无收到的评论</div>
      </div>

      <div v-if="activeTab === 'likes'">
        <div v-for="like in receivedLikes" :key="like.id" class="card p-4 mb-3 shimmer-target">
          <div class="flex items-center gap-2">
            <Avatar :src="like.userAvatar" size="xs" />
            <span class="text-[11px] text-theme-muted">{{ like.userName }} 赞了你的博客</span>
          </div>
          <router-link v-if="like.blogId" :to="`/blog/${like.blogId}`" class="text-[13px] text-theme-text hover:text-theme-accent transition-colors mt-1 block">
            {{ like.blogTitle }}
          </router-link>
        </div>
        <div v-if="!receivedLikes.length" class="text-center text-theme-muted py-8 text-[13px]">暂无收到的点赞</div>
      </div>
    </main>
    <Footer />
    <AlertComponent :message="alertMsg" :type="alertType" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import Avatar from '@/components/Avatar.vue'
import AlertComponent from '@/components/AlertComponent.vue'
import request from '@/utils/request'

const activeTab = ref('comments')
const myComments = ref([])
const receivedComments = ref([])
const receivedLikes = ref([])
const alertMsg = ref('')
const alertType = ref('success')
const tabs = [{ key: 'comments', label: '我的评论' }, { key: 'received', label: '收到的评论' }, { key: 'likes', label: '收到的点赞' }]

onMounted(() => { loadInteractions() })

async function loadInteractions() { try { const res = await request.get('/user/interactions'); myComments.value = res.data?.myComments || []; receivedComments.value = res.data?.receivedComments || []; receivedLikes.value = res.data?.receivedLikes || [] } catch (e) { /* ignore */ } }
async function deleteComment(id) { try { await request.delete(`/comments/${id}`); loadInteractions(); alertMsg.value = '删除成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' } }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('zh-CN') : '' }
</script>
