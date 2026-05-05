<template>
  <div>
    <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">USER MANAGEMENT</h1>
    <div class="flex flex-wrap items-center gap-3 mb-6">
      <input v-model="search" @keyup.enter="loadUsers" type="text" placeholder="搜索用户..." class="input-field !w-auto" />
      <select v-model="statusFilter" @change="loadUsers" class="input-field !w-auto !py-1.5 !text-[12px]">
        <option value="">全部状态</option>
        <option value="active">已启用</option>
        <option value="disabled">已禁用</option>
      </select>
    </div>
    <div class="card overflow-hidden">
      <table class="w-full text-[12px]">
        <thead>
          <tr class="border-b border-theme-border/30 text-theme-muted uppercase tracking-wider" style="font-family: 'JetBrains Mono', monospace;">
            <th class="text-left px-4 py-2.5 font-medium">用户</th>
            <th class="text-left px-4 py-2.5 font-medium hidden sm:table-cell">邮箱</th>
            <th class="text-left px-4 py-2.5 font-medium">状态</th>
            <th class="text-left px-4 py-2.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id" class="border-b border-theme-border/20 last:border-0">
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <Avatar :src="user.avatar" size="sm" />
                <span class="text-theme-text">{{ user.nickname || user.name }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-theme-muted hidden sm:table-cell">{{ user.account }}</td>
            <td class="px-4 py-3">
              <span class="badge" :class="user.status === 'active' ? 'badge-approved' : 'badge-rejected'">
                {{ user.status === 'active' ? '已启用' : '已禁用' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <button @click="toggleUserStatus(user)" class="text-[11px] text-theme-muted hover:text-theme-accent transition-colors shimmer-btn">
                  {{ user.status === 'active' ? '禁用' : '启用' }}
                </button>
                <button @click="deleteUser(user.id)" class="text-[11px] text-theme-muted hover:text-theme-danger transition-colors shimmer-btn">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="!users.length" class="text-center text-theme-muted py-8 text-[13px]">暂无用户</div>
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

const users = ref([])
const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const total = ref(0)
const pageSize = 15
const alertMsg = ref('')
const alertType = ref('success')

onMounted(() => { loadUsers() })

async function loadUsers() { try { const res = await request.get('/admin/users', { params: { page: page.value, pageSize, search: search.value, status: statusFilter.value } }); users.value = res.data?.list || []; total.value = res.data?.total || 0 } catch (e) { /* ignore */ } }
async function toggleUserStatus(user) { try { await request.put(`/admin/users/${user.id}/status`, { status: user.status === 'active' ? 'disabled' : 'active' }); loadUsers(); alertMsg.value = '操作成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '操作失败'; alertType.value = 'error' } }
async function deleteUser(id) { if (!confirm('确定删除该用户？')) return; try { await request.delete(`/admin/users/${id}`); loadUsers(); alertMsg.value = '删除成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' } }
function handlePageChange(p) { page.value = p; loadUsers() }
</script>
