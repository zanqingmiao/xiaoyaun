<template>
  <div class="product-card" @click="goToDetail">
    <div class="product-image-wrapper">
      <img 
        :src="firstImage" 
        :alt="item.title"
        class="product-image"
        loading="lazy"
      />
      <div class="product-badge" v-if="item.campus">
        {{ item.campus }}
      </div>
    </div>
    
    <div class="product-info">
      <div class="product-category-row">
        <span class="product-category">{{ item.category }}</span>
        <span class="product-time">{{ formatTime(item.createTime) }}</span>
      </div>
      
      <h3 class="product-title">{{ item.title }}</h3>
      
      <p class="product-description">{{ item.description }}</p>
      
      <div class="product-footer">
        <div class="product-price">
          <span class="currency">¥</span>
          <span class="amount">{{ item.price }}</span>
        </div>
        <el-button type="primary" size="small" circle icon="ArrowRight" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@element-plus/icons-vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

const router = useRouter()

const firstImage = computed(() => {
  if (!props.item.images) return 'https://via.placeholder.com/300?text=No+Image'
  try {
    const images = JSON.parse(props.item.images)
    return images.length > 0 ? images[0] : 'https://via.placeholder.com/300?text=No+Image'
  } catch (e) {
    return 'https://via.placeholder.com/300?text=No+Image'
  }
})

const goToDetail = () => {
  router.push(`/item/${props.item.id}`)
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getMonth() + 1}-${date.getDate()}`
}
</script>

<style scoped>
.product-card {
  background: #fff;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
  cursor: pointer;
  height: 100%;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border-color);
}

.product-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-md);
  border-color: var(--el-color-primary-light-7);
}

.product-image-wrapper {
  position: relative;
  width: 100%;
  padding-top: 75%; /* 4:3 Aspect Ratio */
  overflow: hidden;
  background: #f8f9fa;
}

.product-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.product-card:hover .product-image {
  transform: scale(1.05);
}

.product-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  color: #fff;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  z-index: 1;
}

.product-info {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-category-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.product-category {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--el-color-primary);
  letter-spacing: 0.5px;
}

.product-time {
  font-size: 11px;
  color: var(--text-secondary);
}

.product-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-description {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0 0 16px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f2f5;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
  color: var(--el-color-danger);
}

.product-price .currency {
  font-size: 14px;
  font-weight: 600;
}

.product-price .amount {
  font-size: 20px;
  font-weight: 800;
}
</style>