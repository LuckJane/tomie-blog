<template>
  <div>
    <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">COMMENT MANAGEMENT</h1>
    <div class="flex flex-wrap items-center gap-3 mb-6">
      <input v-model="search" @keyup.enter="loadComments" type="text" placeholder="搜索评论..." class="input-field !w-auto" />
    </div>
    <div class="space-y-3">
      <div v-for="comment in comments" :key="comment.id" class="card p-4">
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <Avatar :src="comment.userAvatar" size="xs" />
              <span class="text-[11px] text-theme-text">{{ comment.userName }}</span>
              <span class="text-[11px] text-theme-muted">评论了博客 #{{ comment.blogId }}</span>
            </div>
            <p class="text-[13px] text-theme-secondary">{{ comment.content }}</p>
            <span class="text-[11px] text-theme-muted mt-1 block">{{ formatDate(comment.createdAt) }}</span>
          </div>
          <button @click="deleteComment(comment.id)" class="text-[11px] text-theme-muted hover:text-theme-danger transition-colors shimmer-btn shrink-0">删除</button>
        </div>
      </div>
      <div v-if="!comments.length" class="text-center text-theme-muted py-8 text-[13px]">暂无评论</div>
    </div>
    <Pagination :current="page" :total="total" :pageSize="pageSize" @change="handlePageChange" />
    <AlertComponent :message="alertMsg" :type="alertType" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Avatar from '@/components/Avatar.vue'
import Pagination from '@/components/Pagination.vue'
import AlertComponent from '@/components/AlertComponent.vue'
import request from '@/utils/request'

const comments = ref([])
const search = ref('')
const page = ref(1)
const total = ref(0)
const pageSize = 15
const alertMsg = ref('')
const alertType = ref('success')

onMounted(() => { loadComments() })

async function loadComments() { try { const res = await request.get('/admin/comments', { params: { page: page.value, pageSize, search: search.value } }); comments.value = res.data?.list || []; total.value = res.data?.total || 0 } catch (e) { /* ignore */ } }
async function deleteComment(id) { if (!confirm('确定删除？')) return; try { await request.delete(`/admin/comments/${id}`); loadComments(); alertMsg.value = '删除成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' } }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('zh-CN') : '' }
function handlePageChange(p) { page.value = p; loadComments() }
</script>
