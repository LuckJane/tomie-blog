import { useUserStore } from '@/store/user'
import { useAdminStore } from '@/store/admin'

export function isLoggedIn() {
  const userStore = useUserStore()
  return !!userStore.token
}

export function isAdmin() {
  const adminStore = useAdminStore()
  return !!adminStore.token
}

export function isUser() {
  const userStore = useUserStore()
  return !!userStore.token && userStore.userInfo?.role === 'user'
}

export function canDelete(commentUserId, currentUserId, admin) {
  return currentUserId === commentUserId || admin
}
