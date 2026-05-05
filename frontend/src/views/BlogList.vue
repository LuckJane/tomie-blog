<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-6xl mx-auto px-4 py-8">
      <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">
        ALL POSTS
      </h1>

      <!-- Filters -->
      <div class="flex flex-wrap items-center gap-3 mb-6">
        <SearchComponent v-model="searchQuery" @search="loadBlogs" class="flex-1 min-w-[200px]" />
        <select v-model="categoryId" @change="loadBlogs" class="input-field !w-auto !py-1.5 !text-[12px]">
          <option value="">全部分类</option>
          <option v-for="cat in siteStore.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <select v-model="tagId" @change="loadBlogs" class="input-field !w-auto !py-1.5 !text-[12px]">
          <option value="">全部标签</option>
          <option v-for="tag in siteStore.tags" :key="tag.id" :value="tag.id">{{ tag.name }}</option>
        </select>
        <select v-model="sort" @change="loadBlogs" class="input-field !w-auto !py-1.5 !text-[12px]">
          <option value="latest">最新</option>
          <option value="hot">最热</option>
        </select>
      </div>

      <!-- Blog List -->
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
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BlogCard from '@/components/BlogCard.vue'
import SearchComponent from '@/components/SearchComponent.vue'
import Pagination from '@/components/Pagination.vue'
import { useSiteStore } from '@/store/site'
import request from '@/utils/request'

const route = useRoute()
const siteStore = useSiteStore()

const blogs = ref([])
const searchQuery = ref(route.query.search || '')
const categoryId = ref('')
const tagId = ref('')
const sort = ref('latest')
const page = ref(1)
const total = ref(0)
const pageSize = 9

onMounted(() => {
  siteStore.fetchCategories()
  siteStore.fetchTags()
  loadBlogs()
})

async function loadBlogs() {
  try {
    const res = await request.get('/blogs', {
      params: { page: page.value, pageSize, search: searchQuery.value, categoryId: categoryId.value, tagId: tagId.value, sort: sort.value }
    })
    blogs.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (e) { /* ignore */ }
}

function handlePageChange(p) {
  page.value = p
  loadBlogs()
}
</script>
