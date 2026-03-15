<template>
  <div class="item-detail-container" v-if="item">
    <div class="detail card">
      <el-row :gutter="20">
        <el-col :span="12" class="left">
          <div class="gallery">
            <el-carousel v-if="images.length" trigger="click" height="420px">
              <el-carousel-item v-for="img in images" :key="img">
                <img :src="img" class="carousel-image" />
              </el-carousel-item>
            </el-carousel>
            <div v-else class="placeholder">
              暂无图片
            </div>
          </div>
        </el-col>
        <el-col :span="12" class="right">
          <div class="item-info">
            <div class="title">{{ item.title }}</div>
            <div class="price">¥ {{ item.price ?? 0 }}</div>

            <div class="meta">
              <el-tag effect="plain">{{ item.category || '未分类' }}</el-tag>
              <el-tag effect="plain" type="info">{{ item.campus || '未知校区' }}</el-tag>
              <el-tag :type="item.status === 1 ? 'success' : 'warning'">
                {{ item.status === 1 ? '上架中' : '已成交' }}
              </el-tag>
            </div>

            <div class="desc">
              <div class="desc-title">物品描述</div>
              <div class="desc-text">{{ item.description || '暂无描述' }}</div>
            </div>

            <div class="seller-info" v-if="itemDetail && itemDetail.publisher">
              <div class="seller-title">卖家信息</div>
              <div class="seller-details">
                <el-avatar :size="32" :src="itemDetail.publisher.avatar" />
                <span class="seller-name">{{ itemDetail.publisher.username }}</span>
                <el-tag size="small">信用分: {{ itemDetail.publisher.creditScore }}</el-tag>
              </div>
            </div>

            <div class="actions" v-if="userStore.user && itemDetail && itemDetail.publisher && userStore.user.id !== itemDetail.publisher.id">
              <el-button type="primary" size="large" @click="handleBuy">购买 / 置换</el-button>
              <el-button size="large" @click="handleChat">联系卖家</el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const item = ref(null)
const itemDetail = ref(null)

const images = computed(() => {
  if (itemDetail.value && itemDetail.value.imageList) {
    return itemDetail.value.imageList
  }
  return []
})

const fetchItem = async () => {
  try {
    const response = await request.get(`/item/${route.params.id}`)
    console.log('物品详情响应:', response)
    if (response) {
      itemDetail.value = response
      item.value = response.item
      console.log('物品信息:', item.value)
      console.log('发布者信息:', response.publisher)
    }
  } catch (error) {
    console.error('获取物品详情失败:', error)
    ElMessage.error('获取物品详情失败')
  }
}

const handleBuy = async () => {
    if (!item.value || !itemDetail.value || !itemDetail.value.publisher) {
        ElMessage.error('无法获取物品信息')
        return
    }
    
    try {
        await request.post('/order/create', {
            itemId: item.value.id,
            buyerId: userStore.user.id,
            sellerId: itemDetail.value.publisher.id
        })
        ElMessage.success('下单请求已发送！')
        router.push('/user')
    } catch (e) {
        console.error('下单失败:', e)
        ElMessage.error('下单失败，请稍后重试')
    }
}

const handleChat = () => {
    if (!itemDetail.value || !itemDetail.value.publisher) {
        ElMessage.error('无法获取卖家信息')
        return
    }
    
    router.push({
        path: '/chat',
        query: {
            targetId: itemDetail.value.publisher.id
        }
    })
}

onMounted(() => {
  fetchItem()
})
</script>

<style scoped>
.item-detail-container {
  padding: 0;
}

.detail {
  padding: 18px;
}

.gallery {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(17, 24, 39, 0.08);
  background: rgba(17, 24, 39, 0.02);
}

.placeholder {
  height: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(17, 24, 39, 0.55);
  font-weight: 600;
}

.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  background-color: rgba(17, 24, 39, 0.02);
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.title {
  font-size: 22px;
  font-weight: 800;
  line-height: 1.25;
}

.price {
  font-size: 30px;
  color: #f43f5e;
  font-weight: 900;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.desc {
  margin-top: 8px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(17, 24, 39, 0.08);
  background: rgba(255, 255, 255, 0.65);
}

.desc-title {
  font-weight: 800;
  margin-bottom: 8px;
}

.desc-text {
  color: rgba(17, 24, 39, 0.7);
  line-height: 1.7;
  white-space: pre-wrap;
}

.seller-info {
  margin-top: 12px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(17, 24, 39, 0.08);
  background: rgba(248, 250, 252, 0.8);
}

.seller-title {
  font-weight: 800;
  margin-bottom: 8px;
  color: rgba(17, 24, 39, 0.8);
}

.seller-details {
  display: flex;
  align-items: center;
  gap: 8px;
}

.seller-name {
  font-weight: 600;
  color: rgba(17, 24, 39, 0.9);
}

.actions {
  margin-top: 6px;
  display: flex;
  gap: 10px;
}

@media (max-width: 900px) {
  .detail {
    padding: 14px;
  }
}
</style>
