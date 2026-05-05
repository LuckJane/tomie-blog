<template>
  <div class="min-h-screen flex items-center justify-center animate-fade-in px-4" :style="{ background: 'var(--bg-primary)' }">
    <div class="w-full max-w-sm">
      <h1 class="text-2xl font-bold text-theme-text text-center mb-2" style="font-family: 'JetBrains Mono', monospace; letter-spacing: -0.03em;">ADMIN</h1>
      <p class="text-center text-theme-muted text-[12px] mb-8">管理员登录</p>
      <form @submit.prevent="handleLogin" class="card p-6 space-y-4">
        <div class="form-group">
          <label class="form-label">管理员账号</label>
          <input v-model="form.account" type="text" class="input-field" placeholder="请输入管理员账号" />
        </div>
        <div class="form-group">
          <label class="form-label">密码</label>
          <input v-model="form.password" type="password" class="input-field" placeholder="请输入密码" />
        </div>
        <label class="flex items-center gap-1.5 text-[12px] text-theme-muted cursor-pointer shimmer-btn">
          <input v-model="form.remember" type="checkbox" class="rounded border-theme-border" /> 记住密码
        </label>
        <button type="submit" class="btn-primary w-full" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
        <p v-if="error" class="text-center text-[12px] text-theme-danger">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/store/admin'

const router = useRouter()
const adminStore = useAdminStore()
const form = ref({ account: '', password: '', remember: false })
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''
  if (!form.value.account || !form.value.password) { error.value = '请填写完整信息'; return }
  loading.value = true
  try { await adminStore.login(form.value); router.push('/admin') }
  catch (e) { error.value = e.message || '登录失败' }
  finally { loading.value = false }
}
</script>
