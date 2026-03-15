<template>
  <div class="item-list-container">
    <div class="list-header">
      <div class="header-content">
        <h1 class="page-title">全部闲置</h1>
        <p class="page-subtitle">发现校园里的好物，开启绿色生活</p>
      </div>
      
      <div class="search-panel">
        <div class="search-main">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索您心仪的物品..."
            class="search-input"
            size="large"
            @keyup.enter="searchItems"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
            <template #append>
              <el-button @click="searchItems">搜索</el-button>
            </template>
          </el-input>
        </div>
        
        <div class="filter-row">
          <el-select 
            v-model="searchForm.category" 
            placeholder="全部分类" 
            size="default" 
            clearable 
            @change="searchItems"
          >
            <el-option label="全部分类" value="" />
            <el-option label="电子产品" value="电子产品" />
            <el-option label="书籍" value="书籍" />
            <el-option label="服装" value="服装" />
            <el-option label="生活用品" value="生活用品" />
            <el-option label="运动用品" value="运动用品" />
            <el-option label="其他" value="其他" />
          </el-select>
          
          <el-select 
            v-model="searchForm.campus" 
            placeholder="全部校区" 
            size="default" 
            clearable 
            @change="searchItems"
          >
            <el-option label="全部校区" value="" />
            <el-option label="本部" value="本部" />
            <el-option label="东校区" value="东校区" />
            <el-option label="西校区" value="西校区" />
            <el-option label="南校区" value="南校区" />
          </el-select>
        </div>
      </div>
    </div>

    <div class="list-content" v-loading="loading">
      <div v-if="items.length > 0" class="product-grid">
        <ItemCard 
          v-for="item in items" 
          :key="item.id" 
          :item="item"
        />
      </div>
      
      <div v-else-if="!loading" class="empty-state">
        <el-empty description="没有找到相关物品，换个关键词试试吧" />
      </div>
    </div>

    <div class="list-footer" v-if="total > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        layout="prev, pager, next, total"
        background
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import ItemCard from '@/components/ItemCard.vue'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const items = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)

const searchForm = reactive({
  keyword: '',
  category: '',
  campus: ''
})

const loadItems = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      ...searchForm
    }
    
    // 清理空参数
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key]
      }
    })

    const res = await request.get('/item/list', { params })
    items.value = res.records
    total.value = res.total
  } catch (error) {
    console.error('Load items error:', error)
    // 错误处理已在拦截器中完成
  } finally {
    loading.value = false
  }
}

const searchItems = () => {
  currentPage.value = 1
  loadItems()
}

const handlePageChange = (page) => {
  currentPage.value = page
  loadItems()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  loadItems()
})
</script>

<style scoped>
.item-list-container {
  padding-bottom: 60px;
}

.list-header {
  background: #fff;
  padding: 40px 0;
  margin-bottom: 32px;
  border-bottom: 1px solid var(--border-color);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto 32px;
  padding: 0 20px;
}

.page-title {
  font-size: 32px;
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 16px;
  color: var(--text-secondary);
}

.search-panel {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.search-main {
  margin-bottom: 16px;
}

.search-input :deep(.el-input__wrapper) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  padding-left: 16px;
}

.filter-row {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.list-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  min-height: 400px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}

.list-footer {
  max-width: 1200px;
  margin: 48px auto 0;
  display: flex;
  justify-content: center;
  padding: 0 20px;
}

.empty-state {
  padding: 80px 0;
}

@media (max-width: 768px) {
  .list-header {
    padding: 24px 0;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .filter-row {
    flex-wrap: wrap;
  }
  
  .filter-row .el-select {
    flex: 1;
    min-width: 140px;
  }
  
  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 16px;
  }
}
</style>