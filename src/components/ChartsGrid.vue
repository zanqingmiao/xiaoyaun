<template>
  <div class="charts-grid">
    <div class="chart-row">
      <div class="chart-item">
        <ChartRenderer 
          v-if="categoryChart" 
          :chart-data="categoryChart" 
          height="350px" 
        />
        <div v-else class="chart-placeholder">
          <p>正在加载类别分布图...</p>
        </div>
      </div>
      
      <div class="chart-item">
        <ChartRenderer 
          v-if="reviewChart" 
          :chart-data="reviewChart" 
          height="350px" 
        />
        <div v-else class="chart-placeholder">
          <p>正在加载评价分布图...</p>
        </div>
      </div>
    </div>
    
    <div class="chart-row">
      <div class="chart-item full-width">
        <ChartRenderer 
          v-if="transactionChart" 
          :chart-data="transactionChart" 
          height="400px" 
        />
        <div v-else class="chart-placeholder">
          <p>正在加载交易趋势图...</p>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import ChartRenderer from './ChartRenderer.vue'
import axios from 'axios'

export default {
  name: 'ChartsGrid',
  components: {
    ChartRenderer
  },
  props: {
    timeRange: {
      type: String,
      default: 'all'
    }
  },
  data() {
    return {
      categoryChart: null,
      reviewChart: null,
      transactionChart: null,
      loading: false,
      error: null
    }
  },
  mounted() {
    this.loadCharts()
  },
  watch: {
    timeRange() {
      this.loadCharts()
    }
  },
  methods: {
    async loadCharts() {
      this.loading = true
      this.error = null
      
      try {
        // 并行加载所有图表数据
        const [categoryResponse, reviewResponse, transactionResponse] = await Promise.all([
          axios.get('/api/admin/charts/category-distribution'),
          axios.get('/api/admin/charts/review-distribution'),
          axios.get(`/api/admin/charts/transaction-trend?timeRange=${this.timeRange}`)
        ])
        
        if (categoryResponse.data.code === 200) {
          this.categoryChart = categoryResponse.data.data
        }
        
        if (reviewResponse.data.code === 200) {
          this.reviewChart = reviewResponse.data.data
        }
        
        if (transactionResponse.data.code === 200) {
          this.transactionChart = transactionResponse.data.data
        }
        
      } catch (error) {
        console.error('加载图表数据失败:', error)
        this.error = '加载图表失败，请稍后重试'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
<style scoped>
.charts-grid {
  padding: 20px 0;
}

.chart-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.chart-item {
  flex: 1;
  min-width: 400px;
}

.chart-item.full-width {
  flex: 1 1 100%;
  min-width: 100%;
}

.chart-placeholder {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 40px;
  text-align: center;
  color: #7f8c8d;
  height: 350px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .chart-item {
    min-width: 100%;
  }
  
  .chart-row {
    flex-direction: column;
  }
}
</style>