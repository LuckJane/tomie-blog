import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '@/utils/request'

export const useSiteStore = defineStore('site', () => {
  const config = ref({
    title: 'Tomie Blog',
    subtitle: '公共博客平台',
    description: '',
    rules: '',
    contact: ''
  })
  const categories = ref([])
  const tags = ref([])

  async function fetchConfig() {
    try {
      const res = await request.get('/site/config')
      if (res.data) config.value = res.data
    } catch (e) { /* ignore */ }
  }

  async function fetchCategories() {
    try {
      const res = await request.get('/site/categories')
      categories.value = res.data || []
    } catch (e) { /* ignore */ }
  }

  async function fetchTags() {
    try {
      const res = await request.get('/site/tags')
      tags.value = res.data || []
    } catch (e) { /* ignore */ }
  }

  return { config, categories, tags, fetchConfig, fetchCategories, fetchTags }
})
