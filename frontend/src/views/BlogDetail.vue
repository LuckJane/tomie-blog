<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-4xl mx-auto px-4 py-8">
      <article v-if="blog" class="card overflow-hidden">
        <!-- Cover -->
        <div v-if="blog.cover" class="aspect-video overflow-hidden">
          <img :src="blog.cover" :alt="blog.title" class="w-full h-full object-cover shimmer-target" />
        </div>

        <div class="p-6 md:p-8">
          <!-- Meta -->
          <div class="flex items-center gap-2 text-[11px] text-theme-muted mb-4">
            <span v-if="blog.category" class="tag text-[10px] !py-0.5 !px-2">{{ blog.category }}</span>
            <span>{{ formatDate(blog.createdAt) }}</span>
          </div>

          <!-- Title -->
          <h1 class="text-2xl md:text-3xl font-bold text-theme-text mb-6 shimmer-title" style="letter-spacing: -0.03em;">{{ blog.title }}</h1>

          <!-- Author -->
          <div class="flex items-center justify-between mb-8 pb-6 border-b border-theme-border/30">
            <router-link :to="`/user/${blog.userId}`" class="flex items-center gap-3">
              <Avatar :src="blog.userAvatar" size="lg" />
              <div>
                <span class="text-[13px] font-medium text-theme-text hover:text-theme-accent transition-colors">{{ blog.userName }}</span>
                <p class="text-[11px] text-theme-muted mt-0.5">{{ blog.userBio || '' }}</p>
              </div>
            </router-link>
            <button
              v-if="userStore.token && blog.userId !== userStore.userInfo?.id"
              @click="toggleFollow"
              class="text-[12px] shimmer-btn"
              :class="blog.isFollowed ? 'btn-secondary !text-[12px]' : 'btn-primary !text-[12px]'"
            >
              {{ blog.isFollowed ? '已关注' : '关注' }}
            </button>
          </div>

          <!-- Content -->
          <div class="markdown-body mb-8" v-html="renderedContent"></div>

          <!-- Tags -->
          <div v-if="blog.tags && blog.tags.length" class="flex flex-wrap gap-2 mb-6">
            <router-link
              v-for="tag in blog.tags" :key="tag.id || tag"
              :to="`/tag/${tag.id || tag}`"
              class="tag shimmer-btn"
            >
              #{{ tag.name || tag }}
            </router-link>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-4 py-4 border-t border-theme-border/30">
            <button @click="toggleLike" class="flex items-center gap-1.5 text-[13px] transition-colors shimmer-btn" :class="blog.isLiked ? 'text-theme-accent' : 'text-theme-muted hover:text-theme-accent'">
              <svg class="w-4 h-4" :fill="blog.isLiked ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
              </svg>
              {{ blog.likes || 0 }}
            </button>
            <button @click="shareBlog" class="flex items-center gap-1.5 text-[13px] text-theme-muted hover:text-theme-accent transition-colors shimmer-btn">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
              </svg>
              分享
            </button>
          </div>
        </div>
      </article>

      <!-- Comments -->
      <section class="mt-8 card p-6">
        <h3 class="text-[14px] font-semibold text-theme-text mb-4" style="font-family: 'JetBrains Mono', monospace;">
          COMMENTS ({{ comments.length }})
        </h3>

        <!-- Comment Input -->
        <div v-if="userStore.token" class="mb-6">
          <textarea
            v-model="newComment"
            placeholder="写下你的评论..."
            class="input-field"
            rows="3"
          ></textarea>
          <div class="flex justify-between items-center mt-2">
            <span v-if="replyTo" class="text-[12px] text-theme-muted">
              回复 {{ replyTo.userName }} <button @click="cancelReply" class="text-theme-accent ml-1">取消</button>
            </span>
            <button @click="submitComment" class="btn-primary text-[12px] ml-auto" :disabled="!newComment.trim()">提交评论</button>
          </div>
        </div>
        <div v-else class="mb-6 text-center text-[13px] text-theme-muted">
          <router-link to="/login" class="text-theme-accent hover:text-theme-accent-sec transition-colors">登录</router-link> 后参与评论
        </div>

        <!-- Comment List -->
        <div>
          <CommentItem
            v-for="comment in comments" :key="comment.id"
            :comment="comment"
            @reply="handleReply"
            @delete="handleDeleteComment"
            @like="handleLikeComment"
          />
          <div v-if="!comments.length" class="text-center text-theme-muted py-6 text-[13px]">暂无评论</div>
        </div>
      </section>

      <!-- Related Blogs -->
      <section v-if="relatedBlogs.length" class="mt-8">
        <h3 class="text-[14px] font-semibold text-theme-text mb-4 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">
          RELATED
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <BlogCard v-for="b in relatedBlogs" :key="b.id" :blog="b" />
        </div>
      </section>
    </main>
    <Footer />
    <AlertComponent :message="alertMsg" :type="alertType" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import MarkdownIt from 'markdown-it'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import Avatar from '@/components/Avatar.vue'
import BlogCard from '@/components/BlogCard.vue'
import CommentItem from '@/components/CommentItem.vue'
import AlertComponent from '@/components/AlertComponent.vue'
import { useUserStore } from '@/store/user'
import request from '@/utils/request'

const route = useRoute()
const userStore = useUserStore()
const md = new MarkdownIt({ html: false, linkify: true, typographer: true })

const blog = ref(null)
const comments = ref([])
const relatedBlogs = ref([])
const newComment = ref('')
const replyTo = ref(null)
const alertMsg = ref('')
const alertType = ref('success')

const renderedContent = computed(() => blog.value?.content ? md.render(blog.value.content) : '')

onMounted(async () => {
  await loadBlog()
  loadComments()
  loadRelated()
})

async function loadBlog() {
  try {
    const res = await request.get(`/blog/${route.params.id}`)
    blog.value = res.data
  } catch (e) { alertMsg.value = '加载博客失败'; alertType.value = 'error' }
}

async function loadComments() {
  try {
    const res = await request.get(`/blog/${route.params.id}/comments`)
    comments.value = res.data?.list || []
  } catch (e) { /* ignore */ }
}

async function loadRelated() {
  try {
    const res = await request.get(`/blog/${route.params.id}/related`)
    relatedBlogs.value = res.data || []
  } catch (e) { /* ignore */ }
}

async function toggleFollow() {
  if (!userStore.token) return
  try {
    await request.post(`/user/${blog.value.userId}/follow`)
    blog.value.isFollowed = !blog.value.isFollowed
  } catch (e) { /* ignore */ }
}

async function toggleLike() {
  if (!userStore.token) return
  try {
    await request.post(`/blog/${route.params.id}/like`)
    blog.value.isLiked = !blog.value.isLiked
    blog.value.likes += blog.value.isLiked ? 1 : -1
  } catch (e) { /* ignore */ }
}

function shareBlog() {
  navigator.clipboard?.writeText(window.location.href)
  alertMsg.value = '链接已复制'
  alertType.value = 'success'
}

function handleReply(comment) {
  replyTo.value = comment
  newComment.value = ''
}

function cancelReply() {
  replyTo.value = null
}

async function submitComment() {
  if (!newComment.value.trim()) return
  try {
    const payload = { content: newComment.value.trim() }
    if (replyTo.value) payload.parentId = replyTo.value.id
    await request.post(`/blog/${route.params.id}/comments`, payload)
    newComment.value = ''
    replyTo.value = null
    loadComments()
    alertMsg.value = '评论成功'
    alertType.value = 'success'
  } catch (e) { alertMsg.value = '评论失败'; alertType.value = 'error' }
}

async function handleDeleteComment(id) {
  try {
    await request.delete(`/comments/${id}`)
    loadComments()
    alertMsg.value = '删除成功'
    alertType.value = 'success'
  } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' }
}

async function handleLikeComment(id) {
  try {
    await request.post(`/comments/${id}/like`)
    loadComments()
  } catch (e) { /* ignore */ }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}
</script>
