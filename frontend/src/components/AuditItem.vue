<template>
  <div class="card p-4">
    <div class="flex items-start justify-between gap-4">
      <div class="flex-1 min-w-0">
        <h4 class="text-[13px] font-medium text-theme-text truncate">{{ item.title || item.content }}</h4>
        <p v-if="item.summary" class="text-[12px] text-theme-secondary mt-1 line-clamp-2">{{ item.summary }}</p>
        <div class="flex items-center gap-2 mt-2 text-[11px] text-theme-muted">
          <span v-if="item.userName">{{ item.userName }}</span>
          <span v-if="item.createdAt">{{ formatDate(item.createdAt) }}</span>
          <span class="badge" :class="badgeClass">{{ statusLabel }}</span>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button v-if="item.status === 'pending'" @click="$emit('approve', item.id)" class="btn-primary !text-[11px] !px-3 !py-1">通过</button>
        <button v-if="item.status === 'pending'" @click="showRejectModal = true" class="btn-danger !text-[11px] !px-3 !py-1">驳回</button>
        <button @click="$emit('delete', item.id)" class="text-[11px] px-2 py-1 text-theme-muted hover:text-theme-danger transition-colors shimmer-btn">删除</button>
      </div>
    </div>

    <!-- Reject Modal -->
    <div v-if="showRejectModal" class="mt-3 p-3 bg-theme-input rounded-md border border-theme-border/30">
      <textarea
        v-model="rejectReason"
        placeholder="请输入驳回理由..."
        class="input-field !text-[12px]"
        rows="2"
      ></textarea>
      <div class="flex justify-end gap-2 mt-2">
        <button @click="showRejectModal = false" class="btn-secondary !text-[11px] !px-3 !py-1">取消</button>
        <button @click="handleReject" class="btn-primary !text-[11px] !px-3 !py-1">确认驳回</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  item: { type: Object, required: true }
})

const emit = defineEmits(['approve', 'reject', 'delete'])

const showRejectModal = ref(false)
const rejectReason = ref('')

const badgeClass = computed(() => {
  const map = { pending: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' }
  return map[props.item.status] || 'badge-pending'
})

const statusLabel = computed(() => {
  const map = { pending: '待审核', approved: '已通过', rejected: '已驳回' }
  return map[props.item.status] || '待审核'
})

function handleReject() {
  if (!rejectReason.value.trim()) return
  emit('reject', { id: props.item.id, reason: rejectReason.value.trim() })
  showRejectModal.value = false
  rejectReason.value = ''
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}
</script>
