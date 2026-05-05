<template>
  <div class="min-h-screen flex items-center justify-center animate-fade-in px-4">
    <div class="w-full max-w-sm">
      <h1 class="text-2xl font-bold text-theme-text text-center mb-2" style="font-family: 'JetBrains Mono', monospace; letter-spacing: -0.03em;">REGISTER</h1>
      <p class="text-center text-theme-muted text-[12px] mb-8">创建新账户</p>

      <form @submit.prevent="handleRegister" class="card p-6 space-y-4">
        <div class="form-group">
          <label class="form-label">邮箱 / 手机号</label>
          <input v-model="form.account" type="text" class="input-field" placeholder="请输入邮箱或手机号" />
        </div>
        <div class="form-group">
          <label class="form-label">昵称</label>
          <input v-model="form.nickname" type="text" class="input-field" placeholder="请输入昵称" />
        </div>
        <div class="form-group">
          <label class="form-label">密码</label>
          <input v-model="form.password" type="password" class="input-field" placeholder="至少6位密码" />
        </div>
        <div class="form-group">
          <label class="form-label">确认密码</label>
          <input v-model="form.confirmPassword" type="password" class="input-field" placeholder="再次输入密码" />
        </div>
        <button type="submit" class="btn-primary w-full" :disabled="loading">
          {{ loading ? '注册中...' : '注册' }}
        </button>
        <p class="text-center text-[12px] text-theme-muted">
          已有账号？ <router-link to="/login" class="text-theme-accent hover:text-theme-accent-sec transition-colors">登录</router-link>
        </p>
        <p v-if="error" class="text-center text-[12px] text-theme-danger">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const form = ref({ account: '', nickname: '', password: '', confirmPassword: '' })
const loading = ref(false)
const error = ref('')

async function handleRegister() {
  error.value = ''
  if (!form.value.account || !form.value.password) {
    error.value = '请填写完整信息'
    return
  }
  if (form.value.password.length < 6) {
    error.value = '密码至少6位'
    return
  }
  if (form.value.password !== form.value.confirmPassword) {
    error.value = '两次密码不一致'
    return
  }
  loading.value = true
  try {
    await userStore.register(form.value)
    router.push('/login')
  } catch (e) {
    error.value = e.message || '注册失败'
  } finally {
    loading.value = false
  }
}
</script>
