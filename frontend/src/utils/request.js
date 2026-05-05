import axios from 'axios'
import { useUserStore } from '@/store/user'
import { useAdminStore } from '@/store/admin'
import router from '@/router'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000
})

request.interceptors.request.use(config => {
  const userStore = useUserStore()
  const adminStore = useAdminStore()
  const token = adminStore.token || userStore.token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}, error => Promise.reject(error))

request.interceptors.response.use(
  response => {
    const res = response.data
    if (res.code !== 200) {
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  error => {
    if (error.response) {
      const { status } = error.response
      if (status === 401) {
        const userStore = useUserStore()
        const adminStore = useAdminStore()
        userStore.logout()
        adminStore.logout()
        router.push('/login')
      } else if (status === 403) {
        router.push('/403')
      }
    }
    return Promise.reject(error)
  }
)

export default request
