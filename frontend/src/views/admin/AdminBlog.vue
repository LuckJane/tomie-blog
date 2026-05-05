<template>
  <div>
    <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">BLOG MANAGEMENT</h1>
    <div class="flex flex-wrap items-center gap-3 mb-6">
      <input v-model="search" @keyup.enter="loadBlogs" type="text" placeholder="搜索博客..." class="input-field !w-auto" />
      <select v-model="statusFilter" @change="loadBlogs" class="input-field !w-auto !py-1.5 !text-[12px]">
        <option value="">全部状态</option>
        <option value="pending">待审核</option>
        <option value="approved">已通过</option>
        <option value="rejected">已驳回</option>
      </select>
    </div>
    <div class="space-y-3">
      <AuditItem v-for="blog in blogs" :key="blog.id" :item="blog" @approve="handleApprove" @reject="handleReject" @delete="handleDelete" />
      <div v-if="!blogs.length" class="text-center text-theme-muted py-8 text-[13px]">暂无博客</div>
    </div>
    <Pagination :current="page" :total="total" :pageSize="pageSize" @change="handlePageChange" />
    <AlertComponent :message="alertMsg" :type="alertType" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AuditItem from '@/components/AuditItem.vue'
import Pagination from '@/components/Pagination.vue'
import AlertComponent from '@/components/AlertComponent.vue'
import request from '@/utils/request'

const blogs = ref([])
const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const total = ref(0)
const pageSize = 15
const alertMsg = ref('')
const alertType = ref('success')

onMounted(() => { loadBlogs() })

async function loadBlogs() {
  try { const res = await request.get('/admin/blogs', { params: { page: page.value, pageSize, search: search.value, status: statusFilter.value } }); blogs.value = res.data?.list || []; total.value = res.data?.total || 0 } catch (e) { /* ignore */ }
}
async function handleApprove(id) { try { await request.put(`/admin/blogs/${id}/approve`); loadBlogs(); alertMsg.value = '审核通过'; alertType.value = 'success' } catch (e) { alertMsg.value = '操作失败'; alertType.value = 'error' } }
async function handleReject({ id, reason }) { try { await request.put(`/admin/blogs/${id}/reject`, { reason }); loadBlogs(); alertMsg.value = '已驳回'; alertType.value = 'success' } catch (e) { alertMsg.value = '操作失败'; alertType.value = 'error' } }
async function handleDelete(id) { if (!confirm('确定删除？')) return; try { await request.delete(`/admin/blogs/${id}`); loadBlogs(); alertMsg.value = '删除成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' } }
function handlePageChange(p) { page.value = p; loadBlogs() }
</script>
