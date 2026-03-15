<template>
  <div class="chart-container">
    <div ref="chartRef" :style="{ width: '100%', height: height }"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'ChartRenderer',
  props: {
    chartData: {
      type: Object,
      required: true
    },
    height: {
      type: String,
      default: '400px'
    }
  },
  data() {
    return {
      chart: null
    }
  },
  mounted() {
    this.initChart()
  },
  beforeUnmount() {
    if (this.chart) {
      this.chart.dispose()
    }
  },
  watch: {
    chartData: {
      handler() {
        this.updateChart()
      },
      deep: true
    }
  },
  methods: {
    initChart() {
      if (this.$refs.chartRef) {
        this.chart = echarts.init(this.$refs.chartRef)
        this.updateChart()
      }
    },
    
    updateChart() {
      if (!this.chart || !this.chartData) return
      
      let option = {}
      
      switch (this.chartData.chartType) {
        case 'pie':
          option = this.getPieOption()
          break
        case 'bar':
          option = this.getBarOption()
          break
        case 'line':
          option = this.getLineOption()
          break
        default:
          console.warn('不支持的图表类型:', this.chartData.chartType)
          return
      }
      
      this.chart.setOption(option, true)
    },
    
    getPieOption() {
      return {
        title: {
          text: this.chartData.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            name: this.chartData.series[0]?.name || '数据',
            type: 'pie',
            radius: '50%',
            data: this.chartData.series[0]?.data?.map(item => ({
              name: item[0],
              value: item[1]
            })) || [],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }
    },
    
    getBarOption() {
      return {
        title: {
          text: this.chartData.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: this.chartData.labels || []
        },
        yAxis: {
          type: 'value'
        },
        series: this.chartData.series?.map(series => ({
          name: series.name,
          type: 'bar',
          data: series.data || []
        })) || []
      }
    },
    
    getLineOption() {
      return {
        title: {
          text: this.chartData.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: this.chartData.series?.map(s => s.name) || []
        },
        xAxis: {
          type: 'category',
          data: this.chartData.labels || []
        },
        yAxis: {
          type: 'value'
        },
        series: this.chartData.series?.map(series => ({
          name: series.name,
          type: 'line',
          data: series.data || [],
          smooth: true
        })) || []
      }
    }
  }
}
</script>

<style scoped>
.chart-container {
  width: 100%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}
</style>