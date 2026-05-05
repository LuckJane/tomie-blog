import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '@/utils/request'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const userInfo = ref(null)

  function initFromStorage() {
    const t = localStorage.getItem('user_token')
    const u = localStorage.getItem('user_info')
    if (t) token.value = t
    if (u) userInfo.value = JSON.parse(u)
  }

  async function login(data) {
    const res = await request.post('/user/login', data)
    token.value = res.data.token
    userInfo.value = res.data.user
    localStorage.setItem('user_token', res.data.token)
    localStorage.setItem('user_info', JSON.stringify(res.data.user))
    return res
  }

  async function register(data) {
    return await request.post('/user/register', data)
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('user_token')
    localStorage.removeItem('user_info')
  }

  function updateUserInfo(info) {
    userInfo.value = { ...userInfo.value, ...info }
    localStorage.setItem('user_info', JSON.stringify(userInfo.value))
  }

  return { token, userInfo, initFromStorage, login, register, logout, updateUserInfo }
})
