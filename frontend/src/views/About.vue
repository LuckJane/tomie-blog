<template>
  <div class="min-h-screen animate-fade-in">
    <Header />
    <main class="max-w-3xl mx-auto px-4 py-12">
      <h1 class="text-2xl font-bold text-theme-text mb-8 text-center shimmer-title" style="font-family: 'JetBrains Mono', monospace; letter-spacing: -0.03em;">ABOUT</h1>
      <div class="card p-8 space-y-8">
        <section>
          <h2 class="text-[14px] font-semibold text-theme-text mb-3" style="font-family: 'JetBrains Mono', monospace;">PLATFORM</h2>
          <p class="text-[13px] text-theme-secondary leading-relaxed">
            {{ siteStore.config.description || 'Tomie Blog 是一个面向所有人的公共博客平台，旨在为技术爱好者、生活记录者和思想探讨者提供一个自由发表、交流互动的空间。' }}
          </p>
        </section>
        <section>
          <h2 class="text-[14px] font-semibold text-theme-text mb-3" style="font-family: 'JetBrains Mono', monospace;">RULES</h2>
          <div class="text-[13px] text-theme-secondary leading-relaxed whitespace-pre-line">
            {{ siteStore.config.rules || '1. 请文明发言，尊重每一位用户\n2. 禁止发布违法违规内容\n3. 禁止恶意攻击、骚扰他人\n4. 保护个人隐私，不泄露他人信息\n5. 违规内容将被删除，严重者将被封禁账号' }}
          </div>
        </section>
        <section>
          <h2 class="text-[14px] font-semibold text-theme-text mb-3" style="font-family: 'JetBrains Mono', monospace;">CONTACT</h2>
          <p class="text-[13px] text-theme-secondary leading-relaxed">
            {{ siteStore.config.contact || '如有任何问题或建议，请通过平台评论功能联系我们。' }}
          </p>
        </section>
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Header from '@/components/Header.vue'
import Footer from '@/components/Footer.vue'
import { useSiteStore } from '@/store/site'
const siteStore = useSiteStore()
onMounted(() => { siteStore.fetchConfig() })
</script>
