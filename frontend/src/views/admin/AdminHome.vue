<template>
  <div>
    <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">DASHBOARD</h1>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div class="card p-4 text-center shimmer-target">
        <div class="text-2xl font-bold text-theme-text" style="font-family: 'JetBrains Mono', monospace;">{{ stats.userCount || 0 }}</div>
        <div class="text-[11px] text-theme-muted mt-1 uppercase tracking-wider">用户总数</div>
      </div>
      <div class="card p-4 text-center shimmer-target">
        <div class="text-2xl font-bold text-theme-text" style="font-family: 'JetBrains Mono', monospace;">{{ stats.blogCount || 0 }}</div>
        <div class="text-[11px] text-theme-muted mt-1 uppercase tracking-wider">博客总数</div>
      </div>
      <div class="card p-4 text-center shimmer-target">
        <div class="text-2xl font-bold text-theme-text" style="font-family: 'JetBrains Mono', monospace;">{{ stats.commentCount || 0 }}</div>
        <div class="text-[11px] text-theme-muted mt-1 uppercase tracking-wider">评论总数</div>
      </div>
      <div class="card p-4 text-center shimmer-target">
        <div class="text-2xl font-bold text-theme-accent" style="font-family: 'JetBrains Mono', monospace;">{{ stats.pendingCount || 0 }}</div>
        <div class="text-[11px] text-theme-muted mt-1 uppercase tracking-wider">待审核</div>
      </div>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="card p-4">
        <h3 class="text-[12px] font-semibold text-theme-text mb-3 uppercase tracking-wider" style="font-family: 'JetBrains Mono', monospace;">热门分类</h3>
        <div v-for="cat in stats.hotCategories" :key="cat.name" class="flex items-center justify-between py-1.5 text-[12px] border-b border-theme-border/20 last:border-0">
          <span class="text-theme-secondary">{{ cat.name }}</span>
          <span class="text-theme-text font-medium" style="font-family: 'JetBrains Mono', monospace;">{{ cat.count }}</span>
        </div>
        <div v-if="!stats.hotCategories?.length" class="text-[11px] text-theme-muted">暂无数据</div>
      </div>
      <div class="card p-4">
        <h3 class="text-[12px] font-semibold text-theme-text mb-3 uppercase tracking-wider" style="font-family: 'JetBrains Mono', monospace;">热门标签</h3>
        <div v-for="tag in stats.hotTags" :key="tag.name" class="flex items-center justify-between py-1.5 text-[12px] border-b border-theme-border/20 last:border-0">
          <span class="text-theme-secondary">#{{ tag.name }}</span>
          <span class="text-theme-text font-medium" style="font-family: 'JetBrains Mono', monospace;">{{ tag.count }}</span>
        </div>
        <div v-if="!stats.hotTags?.length" class="text-[11px] text-theme-muted">暂无数据</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'

const stats = ref({})
onMounted(async () => { try { const res = await request.get('/admin/stats'); stats.value = res.data || {} } catch (e) { /* ignore */ } })
</script>
