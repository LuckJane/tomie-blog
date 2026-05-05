<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-6xl mx-auto px-4 py-8">
      <!-- Hero -->
      <section class="mb-12 text-center">
        <h1 class="text-3xl md:text-4xl font-light text-tomie-dark tracking-wide mb-3">
          <span class="heading-underline">{{ siteStore.config.title || 'Tomie Blog' }}</span>
        </h1>
        <p class="text-tomie-muted text-sm">{{ siteStore.config.subtitle || '公共博客平台' }}</p>
      </section>

      <!-- Search -->
      <section class="mb-8 max-w-xl mx-auto">
        <SearchComponent v-model="searchQuery" @search="handleSearch" />
      </section>

      <!-- Categories & Tags -->
      <section class="flex flex-wrap gap-2 mb-8 justify-center">
        <router-link
          v-for="cat in siteStore.categories"
          :key="cat.id"
          :to="`/category/${cat.id}`"
          class="px-3 py-1 text-xs text-tomie-muted border border-tomie-border/50 rounded-full hover:border-tomie-red hover:text-tomie-red transition-colors"
        >
          {{ cat.name }}
        </router-link>
        <span class="border-l border-tomie-border/30 mx-1"></span>
        <router-link
          v-for="tag in siteStore.tags"
          :key="tag.id"
          :to="`/tag/${tag.id}`"
          class="px-3 py-1 text-xs text-tomie-muted border border-tomie-border/50 rounded-full hover:border-tomie-red hover:text-tomie-red transition-colors"
        >
          #{{ tag.name }}
        </router-link>
      </section>

      <!-- Featured Blogs -->
      <section v-if="featuredBlogs.length" class="mb-10">
        <h2 class="text-lg font-medium text-tomie-dark mb-4 heading-underline">推荐博客</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <BlogCard v-for="blog in featuredBlogs" :key="blog.id" :blog="blog" />
        </div>
      </section>

      <!-- Hot Blogs -->
      <section v-if="hotBlogs.length" class="mb-10">
        <h2 class="text-lg font-medium text-tomie-dark mb-4 heading-underline">热门博客</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <BlogCard v-for="blog in hotBlogs" :key="blog.id" :blog="blog" />
        </div>
      </section>

      <!-- Latest Blogs -->
      <section class="mb-10">
        <h2 class="text-lg font-medium text-tomie-dark mb-4 heading-underline">最新博客</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <BlogCard v-for="blog in latestBlogs" :key="blog.id" :blog="blog" />
        </div>
        <div class="text-center mt-6">
          <router-link to="/blogs" class="btn-tomie-outline text-sm">查看更多</router-link>
        </div>
      </section>
    </main>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import BlogCard from '@/components/BlogCard.vue'
import SearchComponent from '@/components/SearchComponent.vue'
import { useSiteStore } from '@/store/site'
import request from '@/utils/request'

const router = useRouter()
const siteStore = useSiteStore()

const searchQuery = ref('')
const featuredBlogs = ref([])
const hotBlogs = ref([])
const latestBlogs = ref([])

onMounted(async () => {
  siteStore.fetchConfig()
  siteStore.fetchCategories()
  siteStore.fetchTags()
  try {
    const [featured, hot, latest] = await Promise.all([
      request.get('/blogs', { params: { sort: 'featured', limit: 3 } }),
      request.get('/blogs', { params: { sort: 'hot', limit: 3 } }),
      request.get('/blogs', { params: { sort: 'latest', limit: 6 } })
    ])
    featuredBlogs.value = featured.data?.list || []
    hotBlogs.value = hot.data?.list || []
    latestBlogs.value = latest.data?.list || []
  } catch (e) { /* ignore */ }
})

function handleSearch(q) {
  if (q) router.push({ path: '/blogs', query: { search: q } })
}
</script>
