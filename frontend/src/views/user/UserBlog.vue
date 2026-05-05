<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-5xl mx-auto px-4 py-8">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-[14px] font-semibold text-theme-text tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">MY POSTS</h1>
        <button @click="showEditor = true; resetForm()" class="btn-primary text-[12px]">发布博客</button>
      </div>

      <!-- Editor Modal -->
      <div v-if="showEditor" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" @click.self="showEditor = false">
        <div class="card w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6">
          <h2 class="text-[14px] font-semibold text-theme-text mb-4" style="font-family: 'JetBrains Mono', monospace;">{{ editingId ? 'EDIT POST' : 'NEW POST' }}</h2>
          <form @submit.prevent="handleSaveBlog" class="space-y-4">
            <div class="form-group">
              <label class="form-label">标题</label>
              <input v-model="blogForm.title" type="text" class="input-field" />
            </div>
            <div class="flex gap-4">
              <div class="flex-1 form-group">
                <label class="form-label">分类</label>
                <select v-model="blogForm.categoryId" class="input-field">
                  <option value="">选择分类</option>
                  <option v-for="cat in siteStore.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                </select>
              </div>
              <div class="flex-1 form-group">
                <label class="form-label">标签（逗号分隔）</label>
                <input v-model="blogForm.tags" type="text" class="input-field" placeholder="技术, 随笔" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">封面图</label>
              <div class="flex items-center gap-3">
                <label class="btn-secondary text-[12px] cursor-pointer">
                  选择封面
                  <input type="file" accept="image/*" @change="handleCoverUpload" class="hidden" />
                </label>
                <img v-if="blogForm.cover" :src="blogForm.cover" class="h-16 rounded border border-theme-border/30" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">正文（Markdown）</label>
              <textarea v-model="blogForm.content" rows="12" class="input-field font-mono text-[12px]"></textarea>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" @click="showEditor = false" class="btn-secondary text-[12px]">取消</button>
              <button type="submit" class="btn-primary text-[12px]" :disabled="saving">{{ saving ? '保存中...' : '发布' }}</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Blog List -->
      <div class="space-y-3">
        <div v-for="blog in blogs" :key="blog.id" class="card p-4 flex items-center justify-between shimmer-target">
          <div class="flex-1 min-w-0">
            <h3 class="text-[13px] font-medium text-theme-text truncate">{{ blog.title }}</h3>
            <div class="flex items-center gap-2 mt-1 text-[11px] text-theme-muted">
              <span class="badge" :class="statusClass(blog.status)">{{ statusText(blog.status) }}</span>
              <span>{{ formatDate(blog.createdAt) }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0 ml-4">
            <button @click="editBlog(blog)" class="text-[11px] text-theme-muted hover:text-theme-accent transition-colors shimmer-btn">编辑</button>
            <button @click="deleteBlog(blog.id)" class="text-[11px] text-theme-muted hover:text-theme-danger transition-colors shimmer-btn">删除</button>
          </div>
        </div>
        <div v-if="!blogs.length" class="text-center text-theme-muted py-12 text-[13px]">暂无博客</div>
      </div>
      <Pagination :current="page" :total="total" :pageSize="pageSize" @change="handlePageChange" />
    </main>
    <Footer />
    <AlertComponent :message="alertMsg" :type="alertType" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import Pagination from '@/components/Pagination.vue'
import AlertComponent from '@/components/AlertComponent.vue'
import { useSiteStore } from '@/store/site'
import request from '@/utils/request'

const siteStore = useSiteStore()
const blogs = ref([])
const page = ref(1)
const total = ref(0)
const pageSize = 10
const showEditor = ref(false)
const editingId = ref(null)
const saving = ref(false)
const blogForm = ref({ title: '', content: '', categoryId: '', tags: '', cover: '' })
const alertMsg = ref('')
const alertType = ref('success')

onMounted(() => { siteStore.fetchCategories(); loadBlogs() })

function resetForm() { editingId.value = null; blogForm.value = { title: '', content: '', categoryId: '', tags: '', cover: '' } }

async function loadBlogs() { try { const res = await request.get('/user/blogs', { params: { page: page.value, pageSize } }); blogs.value = res.data?.list || []; total.value = res.data?.total || 0 } catch (e) { /* ignore */ } }

function editBlog(blog) {
  editingId.value = blog.id
  blogForm.value = { title: blog.title, content: blog.content, categoryId: blog.categoryId || '', tags: (blog.tags || []).map(t => t.name || t).join(', '), cover: blog.cover || '' }
  showEditor.value = true
}

async function handleCoverUpload(e) {
  const file = e.target.files[0]; if (!file) return
  const fd = new FormData(); fd.append('file', file)
  try { const res = await request.post('/upload/cover', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); blogForm.value.cover = res.data.url } catch (err) { /* ignore */ }
}

async function handleSaveBlog() {
  if (!blogForm.value.title || !blogForm.value.content) { alertMsg.value = '请填写标题和内容'; alertType.value = 'error'; return }
  saving.value = true
  try {
    if (editingId.value) { await request.put(`/blog/${editingId.value}`, blogForm.value) }
    else { await request.post('/blog', blogForm.value) }
    showEditor.value = false; resetForm(); loadBlogs(); alertMsg.value = '操作成功'; alertType.value = 'success'
  } catch (e) { alertMsg.value = e.message || '操作失败'; alertType.value = 'error' } finally { saving.value = false }
}

async function deleteBlog(id) { if (!confirm('确定删除？')) return; try { await request.delete(`/blog/${id}`); loadBlogs(); alertMsg.value = '删除成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' } }

function statusClass(s) { return s === 'approved' ? 'badge-approved' : s === 'rejected' ? 'badge-rejected' : 'badge-pending' }
function statusText(s) { return s === 'approved' ? '已通过' : s === 'rejected' ? '已驳回' : '待审核' }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('zh-CN') : '' }
function handlePageChange(p) { page.value = p; loadBlogs() }
</script>
