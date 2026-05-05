import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import { useAdminStore } from '@/store/admin'

const routes = [
  // Public pages
  { path: '/', name: 'Home', component: () => import('@/views/Home.vue') },
  { path: '/blogs', name: 'BlogList', component: () => import('@/views/BlogList.vue') },
  { path: '/blog/:id', name: 'BlogDetail', component: () => import('@/views/BlogDetail.vue') },
  { path: '/category/:id?', name: 'Category', component: () => import('@/views/Category.vue') },
  { path: '/tag/:id?', name: 'Tag', component: () => import('@/views/Tag.vue') },
  { path: '/user/:id', name: 'UserHome', component: () => import('@/views/UserHome.vue') },
  { path: '/about', name: 'About', component: () => import('@/views/About.vue') },
  { path: '/login', name: 'Login', component: () => import('@/views/Login.vue') },
  { path: '/register', name: 'Register', component: () => import('@/views/Register.vue') },
  { path: '/forgot-password', name: 'ForgotPassword', component: () => import('@/views/ForgotPassword.vue') },
  { path: '/404', name: 'NotFound', component: () => import('@/views/NotFound.vue') },

  // User dashboard
  {
    path: '/user-dashboard/profile',
    name: 'UserProfile',
    component: () => import('@/views/user/UserProfile.vue'),
    meta: { requiresAuth: true, role: 'user' }
  },
  {
    path: '/user-dashboard/blogs',
    name: 'UserBlog',
    component: () => import('@/views/user/UserBlog.vue'),
    meta: { requiresAuth: true, role: 'user' }
  },
  {
    path: '/user-dashboard/interactions',
    name: 'UserInteraction',
    component: () => import('@/views/user/UserInteraction.vue'),
    meta: { requiresAuth: true, role: 'user' }
  },
  {
    path: '/user-dashboard/follows',
    name: 'UserFollow',
    component: () => import('@/views/user/UserFollow.vue'),
    meta: { requiresAuth: true, role: 'user' }
  },

  // Admin dashboard
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/AdminLogin.vue')
  },
  {
    path: '/admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      { path: '', name: 'AdminHome', component: () => import('@/views/admin/AdminHome.vue') },
      { path: 'blogs', name: 'AdminBlog', component: () => import('@/views/admin/AdminBlog.vue') },
      { path: 'users', name: 'AdminUser', component: () => import('@/views/admin/AdminUser.vue') },
      { path: 'comments', name: 'AdminComment', component: () => import('@/views/admin/AdminComment.vue') },
      { path: 'categories-tags', name: 'AdminCategoryTag', component: () => import('@/views/admin/AdminCategoryTag.vue') },
      { path: 'config', name: 'AdminConfig', component: () => import('@/views/admin/AdminConfig.vue') }
    ]
  },

  { path: '/:pathMatch(.*)*', redirect: '/404' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const adminStore = useAdminStore()

  if (to.meta.requiresAuth) {
    if (to.meta.role === 'admin') {
      if (!adminStore.token) {
        next({ name: 'AdminLogin', query: { redirect: to.fullPath } })
      } else {
        next()
      }
    } else if (to.meta.role === 'user') {
      if (!userStore.token) {
        next({ name: 'Login', query: { redirect: to.fullPath } })
      } else {
        next()
      }
    }
  } else {
    next()
  }
})

export default router
