<template>
  <div>
    <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">SITE CONFIG</h1>
    <div class="card p-6 max-w-2xl">
      <form @submit.prevent="handleSave" class="space-y-4">
        <div class="form-group">
          <label class="form-label">网站标题</label>
          <input v-model="form.title" type="text" class="input-field" />
        </div>
        <div class="form-group">
          <label class="form-label">副标题</label>
          <input v-model="form.subtitle" type="text" class="input-field" />
        </div>
        <div class="form-group">
          <label class="form-label">平台介绍</label>
          <textarea v-model="form.description" rows="4" class="input-field"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">使用规则</label>
          <textarea v-model="form.rules" rows="4" class="input-field"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">联系方式</label>
          <input v-model="form.contact" type="text" class="input-field" />
        </div>
        <button type="submit" class="btn-primary" :disabled="loading">{{ loading ? '保存中...' : '保存配置' }}</button>
        <p v-if="success" class="text-[12px] text-theme-success">{{ success }}</p>
        <p v-if="error" class="text-[12px] text-theme-danger">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useSiteStore } from '@/store/site'
import request from '@/utils/request'

const siteStore = useSiteStore()
const form = ref({ title: '', subtitle: '', description: '', rules: '', contact: '' })
const loading = ref(false)
const success = ref('')
const error = ref('')

onMounted(() => { siteStore.fetchConfig().then(() => { form.value = { ...siteStore.config } }) })

async function handleSave() {
  loading.value = true; success.value = ''; error.value = ''
  try { await request.put('/admin/config', form.value); siteStore.fetchConfig(); success.value = '保存成功' }
  catch (e) { error.value = e.message || '保存失败' }
  finally { loading.value = false }
}
</script>
