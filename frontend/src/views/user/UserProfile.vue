<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-3xl mx-auto px-4 py-8">
      <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">PROFILE</h1>
      <div class="card p-6">
        <div class="flex items-center gap-4 mb-6 pb-6 border-b border-theme-border/30">
          <Avatar :src="form.avatar" size="xl" />
          <div>
            <label class="btn-secondary text-[12px] cursor-pointer">
              更换头像
              <input type="file" accept="image/*" @change="handleAvatarUpload" class="hidden" />
            </label>
            <p class="text-[11px] text-theme-muted mt-2">支持 jpg、png，不超过 2MB</p>
          </div>
        </div>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="form-group">
            <label class="form-label">昵称</label>
            <input v-model="form.nickname" type="text" class="input-field" />
          </div>
          <div class="form-group">
            <label class="form-label">简介</label>
            <textarea v-model="form.bio" rows="3" class="input-field"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">修改密码（不修改请留空）</label>
            <input v-model="form.password" type="password" class="input-field" placeholder="新密码" />
          </div>
          <div class="form-group">
            <label class="form-label">确认新密码</label>
            <input v-model="form.confirmPassword" type="password" class="input-field" placeholder="再次输入新密码" />
          </div>
          <button type="submit" class="btn-primary" :disabled="loading">{{ loading ? '保存中...' : '保存修改' }}</button>
          <p v-if="error" class="text-[12px] text-theme-danger">{{ error }}</p>
          <p v-if="success" class="text-[12px] text-theme-success">{{ success }}</p>
        </form>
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
import { useUserStore } from '@/store/user'
import request from '@/utils/request'

const userStore = useUserStore()
const form = ref({ nickname: '', bio: '', avatar: '', password: '', confirmPassword: '' })
const loading = ref(false)
const error = ref('')
const success = ref('')
const alertMsg = ref('')
const alertType = ref('success')

onMounted(() => {
  if (userStore.userInfo) {
    form.value.nickname = userStore.userInfo.nickname || ''
    form.value.bio = userStore.userInfo.bio || ''
    form.value.avatar = userStore.userInfo.avatar || ''
  }
})

async function handleAvatarUpload(e) {
  const file = e.target.files[0]
  if (!file) return
  const fd = new FormData(); fd.append('file', file)
  try { const res = await request.post('/upload/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); form.value.avatar = res.data.url; alertMsg.value = '头像上传成功'; alertType.value = 'success' }
  catch (err) { alertMsg.value = '上传失败'; alertType.value = 'error' }
}

async function handleSave() {
  error.value = ''; success.value = ''
  if (form.value.password && form.value.password !== form.value.confirmPassword) { error.value = '两次密码不一致'; return }
  loading.value = true
  try {
    const payload = { nickname: form.value.nickname, bio: form.value.bio, avatar: form.value.avatar }
    if (form.value.password) payload.password = form.value.password
    await request.put('/user/profile', payload)
    userStore.updateUserInfo(payload)
    success.value = '保存成功'
    form.value.password = ''; form.value.confirmPassword = ''
  } catch (e) { error.value = e.message || '保存失败' } finally { loading.value = false }
}
</script>
