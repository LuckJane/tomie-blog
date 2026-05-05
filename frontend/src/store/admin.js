import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '@/utils/request'

export const useAdminStore = defineStore('admin', () => {
  const token = ref('')
  const adminInfo = ref(null)

  function initFromStorage() {
    const t = localStorage.getItem('admin_token')
    const u = localStorage.getItem('admin_info')
    if (t) token.value = t
    if (u) adminInfo.value = JSON.parse(u)
  }

  async function login(data) {
    const res = await request.post('/admin/login', data)
    token.value = res.data.token
    adminInfo.value = res.data.admin
    localStorage.setItem('admin_token', res.data.token)
    localStorage.setItem('admin_info', JSON.stringify(res.data.admin))
    return res
  }

  function logout() {
    token.value = ''
    adminInfo.value = null
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_info')
  }

  return { token, adminInfo, initFromStorage, login, logout }
})
