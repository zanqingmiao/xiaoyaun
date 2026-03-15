<template>
  <div class="analytics-dashboard">
    <!-- 统计卡片区域 -->
    <div class="statistics-cards">
      <div class="card-row">
        <div class="stat-card">
          <div class="card-header">
            <h3>商品统计</h3>
            <i class="icon">📦</i>
          </div>
          <div class="card-content">
            <div class="main-number">{{ categoryStats.totalItems || 0 }}</div>
            <div class="sub-text">总商品数</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="card-header">
            <h3>交易统计</h3>
            <i class="icon">💰</i>
          </div>
          <div class="card-content">
            <div class="main-number">{{ transactionStats.totalTransactions || 0 }}</div>
            <div class="sub-text">总交易数</div>
            <div class="success-rate">成功率: {{ transactionStats.successRate || 0 }}%</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="card-header">
            <h3>评价统计</h3>
            <i class="icon">⭐</i>
          </div>
          <div class="card-content">
            <div class="main-number">{{ reviewStats.totalReviews || 0 }}</div>
            <div class="sub-text">总评价数</div>
            <div class="average-rating">平均评分: {{ reviewStats.averageRating || 0 }}</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 时间筛选器 -->
    <div class="time-filter">
      <label>时间范围:</label>
      <select v-model="selectedTimeRange" @change="refreshData">
        <option value="day">最近一天</option>
        <option value="week">最近一周</option>
        <option value="month">最近一月</option>
        <option value="all">全部时间</option>
      </select>
    </div>
    
    <!-- 图表区域 -->
    <ChartsGrid :time-range="selectedTimeRange" />
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      <p>正在加载数据...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-if="error" class="error">
      <p>{{ error }}</p>
      <button @click="refreshData">重新加载</button>
    </div>
  </div>
</template>
<script>
import axios from 'axios'
import ChartsGrid from './ChartsGrid.vue'

export default {
  name: 'AnalyticsDashboard',
  components: {
    ChartsGrid
  },
  data() {
    return {
      loading: false,
      error: null,
      selectedTimeRange: 'all',
      categoryStats: {},
      transactionStats: {},
      reviewStats: {}
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      this.error = null
      
      try {
        // 并行加载所有统计数据
        const [categoryResponse, transactionResponse, reviewResponse] = await Promise.all([
          axios.get(`/api/admin/analytics/categories?timeRange=${this.selectedTimeRange}`),
          axios.get(`/api/admin/analytics/transactions?timeRange=${this.selectedTimeRange}`),
          axios.get(`/api/admin/analytics/reviews?timeRange=${this.selectedTimeRange}`)
        ])
        
        if (categoryResponse.data.code === 200) {
          this.categoryStats = categoryResponse.data.data
        }
        
        if (transactionResponse.data.code === 200) {
          this.transactionStats = transactionResponse.data.data
        }
        
        if (reviewResponse.data.code === 200) {
          this.reviewStats = reviewResponse.data.data
        }
        
      } catch (error) {
        console.error('加载统计数据失败:', error)
        this.error = '加载数据失败，请稍后重试'
      } finally {
        this.loading = false
      }
    },
    
    refreshData() {
      this.loadData()
    }
  }
}
</script>
<style scoped>
.analytics-dashboard {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.statistics-cards {
  margin-bottom: 30px;
}

.card-row {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex: 1;
  min-width: 250px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.card-header h3 {
  margin: 0;
  color: #333;
  font-size: 16px;
}

.icon {
  font-size: 24px;
}

.card-content {
  text-align: center;
}

.main-number {
  font-size: 32px;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 5px;
}

.sub-text {
  color: #7f8c8d;
  font-size: 14px;
  margin-bottom: 10px;
}

.success-rate, .average-rating {
  color: #27ae60;
  font-size: 12px;
  font-weight: 500;
}

.time-filter {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.time-filter label {
  font-weight: 500;
  color: #333;
}

.time-filter select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
}

.loading, .error {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.error {
  color: #e74c3c;
}

.error button {
  margin-top: 10px;
  padding: 8px 16px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.error button:hover {
  background: #2980b9;
}
</style>