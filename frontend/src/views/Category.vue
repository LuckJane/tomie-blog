<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-6xl mx-auto px-4 py-8">
      <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">
        CATEGORIES
      </h1>

      <div class="flex flex-wrap gap-2 mb-8">
        <button @click="selectCategory('')" class="tag shimmer-btn" :class="{ 'tag-active': !selectedId }">全部</button>
        <button
          v-for="cat in siteStore.categories" :key="cat.id"
          @click="selectCategory(cat.id)"
          class="tag shimmer-btn"
          :class="{ 'tag-active': selectedId === cat.id }"
        >{{ cat.name }}</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <BlogCard v-for="blog in blogs" :key="blog.id" :blog="blog" />
      </div>
      <div v-if="!blogs.length" class="text-center text-theme-muted py-12 text-[13px]">暂无博客</div>
      <Pagination :current="page" :total="total" :pageSize="pageSize" @change="handlePageChange" />
    </main>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BlogCard from '@/components/BlogCard.vue'
import Pagination from '@/components/Pagination.vue'
import { useSiteStore } from '@/store/site'
import request from '@/utils/request'

const route = useRoute()
const router = useRouter()
const siteStore = useSiteStore()
const blogs = ref([])
const selectedId = ref(route.params.id || '')
const page = ref(1)
const total = ref(0)
const pageSize = 9

onMounted(() => { siteStore.fetchCategories(); loadBlogs() })
watch(() => route.params.id, (val) => { selectedId.value = val || ''; page.value = 1; loadBlogs() })

function selectCategory(id) {
  selectedId.value = id; page.value = 1
  router.push(id ? `/category/${id}` : '/category')
  loadBlogs()
}

async function loadBlogs() {
  try {
    const res = await request.get('/blogs', { params: { page: page.value, pageSize, categoryId: selectedId.value } })
    blogs.value = res.data?.list || []; total.value = res.data?.total || 0
  } catch (e) { /* ignore */ }
}

function handlePageChange(p) { page.value = p; loadBlogs() }
</script>
