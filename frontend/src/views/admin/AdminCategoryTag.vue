<template>
  <div>
    <h1 class="text-[14px] font-semibold text-theme-text mb-6 tracking-tight shimmer-title" style="font-family: 'JetBrains Mono', monospace;">CATEGORIES & TAGS</h1>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Categories -->
      <div class="card p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-[12px] font-semibold text-theme-text uppercase tracking-wider" style="font-family: 'JetBrains Mono', monospace;">分类</h3>
          <button @click="showCatForm = true; editCat = null; catForm = { name: '', description: '' }" class="text-[11px] text-theme-accent hover:text-theme-accent-sec transition-colors shimmer-btn">+ 新增</button>
        </div>
        <div v-for="cat in categories" :key="cat.id" class="flex items-center justify-between py-2 border-b border-theme-border/20 last:border-0">
          <div>
            <span class="text-[13px] text-theme-text">{{ cat.name }}</span>
            <span class="text-[11px] text-theme-muted ml-2">{{ cat.description }}</span>
          </div>
          <div class="flex gap-2">
            <button @click="editCategory(cat)" class="text-[11px] text-theme-muted hover:text-theme-accent shimmer-btn">编辑</button>
            <button @click="deleteCategory(cat.id)" class="text-[11px] text-theme-muted hover:text-theme-danger shimmer-btn">删除</button>
          </div>
        </div>
        <div v-if="!categories.length" class="text-[11px] text-theme-muted py-2">暂无分类</div>
        <!-- Modal -->
        <div v-if="showCatForm" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" @click.self="showCatForm = false">
          <div class="card p-6 w-full max-w-sm">
            <h4 class="text-[13px] font-semibold text-theme-text mb-3">{{ editCat ? '编辑分类' : '新增分类' }}</h4>
            <input v-model="catForm.name" type="text" placeholder="分类名称" class="input-field mb-3" />
            <textarea v-model="catForm.description" placeholder="分类描述" class="input-field mb-3" rows="2"></textarea>
            <div class="flex justify-end gap-2">
              <button @click="showCatForm = false" class="btn-secondary text-[12px]">取消</button>
              <button @click="saveCategory" class="btn-primary text-[12px]">保存</button>
            </div>
          </div>
        </div>
      </div>
      <!-- Tags -->
      <div class="card p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-[12px] font-semibold text-theme-text uppercase tracking-wider" style="font-family: 'JetBrains Mono', monospace;">标签</h3>
          <button @click="showTagForm = true; editTag = null; tagForm = { name: '' }" class="text-[11px] text-theme-accent hover:text-theme-accent-sec transition-colors shimmer-btn">+ 新增</button>
        </div>
        <div v-for="tag in tagsList" :key="tag.id" class="flex items-center justify-between py-2 border-b border-theme-border/20 last:border-0">
          <span class="text-[13px] text-theme-text">#{{ tag.name }}</span>
          <div class="flex gap-2">
            <button @click="editTagItem(tag)" class="text-[11px] text-theme-muted hover:text-theme-accent shimmer-btn">编辑</button>
            <button @click="deleteTag(tag.id)" class="text-[11px] text-theme-muted hover:text-theme-danger shimmer-btn">删除</button>
          </div>
        </div>
        <div v-if="!tagsList.length" class="text-[11px] text-theme-muted py-2">暂无标签</div>
        <!-- Modal -->
        <div v-if="showTagForm" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" @click.self="showTagForm = false">
          <div class="card p-6 w-full max-w-sm">
            <h4 class="text-[13px] font-semibold text-theme-text mb-3">{{ editTag ? '编辑标签' : '新增标签' }}</h4>
            <input v-model="tagForm.name" type="text" placeholder="标签名称" class="input-field mb-3" />
            <div class="flex justify-end gap-2">
              <button @click="showTagForm = false" class="btn-secondary text-[12px]">取消</button>
              <button @click="saveTag" class="btn-primary text-[12px]">保存</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <AlertComponent :message="alertMsg" :type="alertType" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AlertComponent from '@/components/AlertComponent.vue'
import request from '@/utils/request'

const categories = ref([])
const tagsList = ref([])
const showCatForm = ref(false)
const showTagForm = ref(false)
const editCat = ref(null)
const editTag = ref(null)
const catForm = ref({ name: '', description: '' })
const tagForm = ref({ name: '' })
const alertMsg = ref('')
const alertType = ref('success')

onMounted(() => { loadCategories(); loadTags() })

async function loadCategories() { try { const res = await request.get('/admin/categories'); categories.value = res.data || [] } catch (e) { /* ignore */ } }
async function loadTags() { try { const res = await request.get('/admin/tags'); tagsList.value = res.data || [] } catch (e) { /* ignore */ } }

function editCategory(cat) { editCat.value = cat.id; catForm.value = { name: cat.name, description: cat.description || '' }; showCatForm.value = true }
function editTagItem(tag) { editTag.value = tag.id; tagForm.value = { name: tag.name }; showTagForm.value = true }

async function saveCategory() { if (!catForm.value.name) return; try { if (editCat.value) { await request.put(`/admin/categories/${editCat.value}`, catForm.value) } else { await request.post('/admin/categories', catForm.value) }; showCatForm.value = false; loadCategories(); alertMsg.value = '保存成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '保存失败'; alertType.value = 'error' } }
async function saveTag() { if (!tagForm.value.name) return; try { if (editTag.value) { await request.put(`/admin/tags/${editTag.value}`, tagForm.value) } else { await request.post('/admin/tags', tagForm.value) }; showTagForm.value = false; loadTags(); alertMsg.value = '保存成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '保存失败'; alertType.value = 'error' } }
async function deleteCategory(id) { if (!confirm('确定删除？')) return; try { await request.delete(`/admin/categories/${id}`); loadCategories(); alertMsg.value = '删除成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' } }
async function deleteTag(id) { if (!confirm('确定删除？')) return; try { await request.delete(`/admin/tags/${id}`); loadTags(); alertMsg.value = '删除成功'; alertType.value = 'success' } catch (e) { alertMsg.value = '删除失败'; alertType.value = 'error' } }
</script>
