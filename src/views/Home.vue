<template>
  <div class="home-container">
    <div class="nearby" v-if="nearbyItems.length > 0">
      <div class="nearby-header">
        <div class="title">附近好物</div>
        <div class="sub">{{ userCampus ? '当前校区：' + userCampus : '为你推荐' }}</div>
      </div>
      <div class="nearby-list">
        <div class="nearby-item" v-for="item in nearbyItems" :key="item.id">
          <item-card :item="item" />
        </div>
      </div>
    </div>

    <div class="filter-bar card">
      <div class="filter-row">
        <el-input v-model="keyword" placeholder="搜索标题/描述" class="kw" @keyup.enter="fetchItems">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select v-model="category" placeholder="分类" clearable class="sel">
          <el-option label="图书" value="Book" />
          <el-option label="数码" value="Electronics" />
          <el-option label="服饰" value="Clothing" />
          <el-option label="日用" value="Daily" />
          <el-option label="其他" value="Others" />
        </el-select>
        <el-select v-model="campus" placeholder="校区" clearable class="sel">
          <el-option label="北校区" value="North" />
          <el-option label="南校区" value="South" />
        </el-select>
        <el-button type="primary" class="btn" @click="fetchItems">查询</el-button>
      </div>
    </div>

    <div class="item-list">
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in items" :key="item.id" style="margin-bottom: 20px">
          <el-card :body-style="{ padding: '0px' }" @click="$router.push('/item/' + item.id)" class="item-card">
            <div class="image-wrapper">
                <img :src="getImageUrl(item.images)" class="image" />
            </div>
            <div class="info">
              <div class="title">{{ item.title }}</div>
              <div class="meta">
                <el-tag size="small" effect="plain">{{ item.category || '未分类' }}</el-tag>
                <el-tag size="small" effect="plain" type="info">{{ item.campus || '未知校区' }}</el-tag>
              </div>
              <div class="bottom">
                <div class="price">¥ {{ item.price ?? 0 }}</div>
                <div class="more">
                  <span class="muted">查看详情</span>
                  <el-icon><ArrowRight /></el-icon>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="pagination">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="size"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'
import ItemCard from '@/components/ItemCard.vue'

const keyword = ref('')
const category = ref('')
const campus = ref('')
const page = ref(1)
const size = ref(12)
const total = ref(0)
const items = ref([])
const nearbyItems = ref([])
const userCampus = ref('')

const fetchItems = async () => {
  const res = await request.get('/item/list', {
    params: {
      page: page.value,
      size: size.value,
      keyword: keyword.value,
      category: category.value,
      campus: campus.value
    }
  })
  items.value = res.records
  total.value = res.total
}

const fetchNearby = async () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    userCampus.value = user?.campus || ''
    const res = await request.get('/item/nearby', {
      params: {
        campus: userCampus.value || '',
        limit: 8
      }
    })
    nearbyItems.value = Array.isArray(res) ? res : (res.records || [])
  } catch (e) {
    nearbyItems.value = []
  }
}

const handlePageChange = (val) => {
  page.value = val
  fetchItems()
}

const getImageUrl = (imagesJson) => {
  if (!imagesJson) return 'https://via.placeholder.com/300'
  try {
    const images = JSON.parse(imagesJson)
    if (images && images.length > 0) {
      return images[0]
    }
  } catch (e) {
    return 'https://via.placeholder.com/300'
  }
  return 'https://via.placeholder.com/300'
}

onMounted(() => {
  fetchItems()
  fetchNearby()
})
</script>

<style scoped>
.nearby {
  margin-bottom: 18px;
}
.nearby-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.nearby .title {
  font-size: 18px;
  font-weight: 800;
}
.nearby .sub {
  font-size: 13px;
  color: rgba(17, 24, 39, 0.55);
}
.nearby-list {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.nearby-item {
  min-width: 240px;
  flex: 0 0 auto;
}
.filter-bar {
  margin-bottom: 18px;
  padding: 16px;
}

.filter-row {
  display: grid;
  grid-template-columns: 1fr 160px 160px 110px;
  gap: 12px;
  align-items: center;
}

.kw {
  width: 100%;
}

.sel {
  width: 100%;
}

.btn {
  height: 40px;
}

.item-card {
  cursor: pointer;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(17, 24, 39, 0.08);
  box-shadow: 0 12px 26px rgba(17, 24, 39, 0.06);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.item-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 40px rgba(17, 24, 39, 0.1);
}

.image-wrapper {
  width: 100%;
  height: 210px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(17, 24, 39, 0.04);
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info {
  padding: 14px 14px 12px;
}

.title {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
  height: 40px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.meta {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}

.bottom {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.price {
  font-size: 18px;
  font-weight: 800;
  color: #f43f5e;
}

.more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(17, 24, 39, 0.55);
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

@media (max-width: 900px) {
  .filter-row {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
