<template>
  <div class="min-h-screen flex items-center justify-center animate-fade-in px-4">
    <div class="w-full max-w-sm">
      <h1 class="text-2xl font-light text-tomie-dark text-center mb-8">找回密码</h1>
      <form @submit.prevent="handleReset" class="bg-white rounded-lg border border-tomie-border/50 p-6 space-y-4">
        <div>
          <label class="block text-sm text-tomie-muted mb-1">邮箱 / 手机号</label>
          <input v-model="form.account" type="text" class="w-full px-3 py-2 text-sm border border-tomie-border/50 rounded bg-tomie-paper focus:outline-none focus:border-tomie-red/50 transition-colors" />
        </div>
        <div>
          <label class="block text-sm text-tomie-muted mb-1">验证码</label>
          <div class="flex gap-2">
            <input v-model="form.code" type="text" class="flex-1 px-3 py-2 text-sm border border-tomie-border/50 rounded bg-tomie-paper focus:outline-none focus:border-tomie-red/50 transition-colors" />
            <button type="button" @click="sendCode" :disabled="codeCooldown > 0" class="px-3 py-2 text-xs border border-tomie-border/50 rounded hover:border-tomie-red hover:text-tomie-red transition-colors disabled:opacity-50">
              {{ codeCooldown > 0 ? `${codeCooldown}s` : '发送验证码' }}
            </button>
          </div>
        </div>
        <div>
          <label class="block text-sm text-tomie-muted mb-1">新密码</label>
          <input v-model="form.newPassword" type="password" class="w-full px-3 py-2 text-sm border border-tomie-border/50 rounded bg-tomie-paper focus:outline-none focus:border-tomie-red/50 transition-colors" />
        </div>
        <div>
          <label class="block text-sm text-tomie-muted mb-1">确认新密码</label>
          <input v-model="form.confirmPassword" type="password" class="w-full px-3 py-2 text-sm border border-tomie-border/50 rounded bg-tomie-paper focus:outline-none focus:border-tomie-red/50 transition-colors" />
        </div>
        <button type="submit" class="w-full btn-tomie text-sm" :disabled="loading">
          {{ loading ? '重置中...' : '重置密码' }}
        </button>
        <p class="text-center text-xs text-tomie-muted">
          <router-link to="/login" class="text-tomie-red hover:underline">返回登录</router-link>
        </p>
        <p v-if="error" class="text-center text-xs text-red-500">{{ error }}</p>
        <p v-if="success" class="text-center text-xs text-green-600">{{ success }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'

const router = useRouter()
const form = ref({ account: '', code: '', newPassword: '', confirmPassword: '' })
const loading = ref(false)
const error = ref('')
const success = ref('')
const codeCooldown = ref(0)

async function sendCode() {
  if (!form.value.account) { error.value = '请输入邮箱或手机号'; return }
  try {
    await request.post('/user/forgot-password/send-code', { account: form.value.account })
    codeCooldown.value = 60
    const timer = setInterval(() => {
      codeCooldown.value--
      if (codeCooldown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (e) { error.value = e.message || '发送失败' }
}

async function handleReset() {
  error.value = ''
  success.value = ''
  if (!form.value.account || !form.value.code || !form.value.newPassword) {
    error.value = '请填写完整信息'
    return
  }
  if (form.value.newPassword !== form.value.confirmPassword) {
    error.value = '两次密码不一致'
    return
  }
  loading.value = true
  try {
    await request.post('/user/forgot-password/reset', form.value)
    success.value = '密码重置成功，正在跳转...'
    setTimeout(() => router.push('/login'), 1500)
  } catch (e) {
    error.value = e.message || '重置失败'
  } finally {
    loading.value = false
  }
}
</script>
