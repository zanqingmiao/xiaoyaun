<template>
  <div>
    <div v-if="mode === 'history'">
      <div style="margin-bottom: 12px; display: flex; gap: 8px; align-items: center;">
        <el-button type="success" :disabled="signedInToday" @click="signInDaily">
          {{ signedInToday ? '今日已签到' : '每日签到 +5 积分' }}
        </el-button>
      </div>
      <el-table :data="pointsHistory" style="width: 100%" v-loading="pointsLoading">
        <el-table-column prop="points" label="积分变化" width="120">
          <template #default="scope">
            <span :class="scope.row.points > 0 ? 'points-plus' : 'points-minus'">
              {{ scope.row.points > 0 ? '+' : '' }}{{ scope.row.points }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="原因" min-width="150" />
        <el-table-column prop="createTime" label="时间" width="150">
          <template #default="scope">
            {{ formatTime(scope.row.createTime) }}
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          @current-change="handlePointsPageChange"
          :current-page="pointsPage"
          :page-size="pageSize"
          :total="pointsTotal"
          layout="prev, pager, next, total"
        />
      </div>
    </div>

    <div v-else-if="mode === 'ranking'">
      <el-table :data="pointsRanking" style="width: 100%" v-loading="rankingLoading">
        <el-table-column type="index" label="排名" width="80" />
        <el-table-column prop="username" label="用户名" min-width="160" />
        <el-table-column prop="points" label="积分" width="120" />
      </el-table>
    </div>
  </div>
  </template>

<script>
import request from '@/utils/request'

export default {
  name: 'UserPointsView',
  props: {
    userId: {
      type: Number,
      required: false
    },
    mode: {
      type: String,
      default: 'history' // 'history' | 'ranking'
    },
    pageSize: {
      type: Number,
      default: 10
    }
  },
  data() {
    return {
      // history
      pointsHistory: [],
      pointsLoading: false,
      pointsPage: 1,
      pointsTotal: 0,
      signedInToday: false,
      // ranking
      pointsRanking: [],
      rankingLoading: false
    }
  },
  mounted() {
    if (this.mode === 'history') {
      this.loadPointsHistory();
    } else if (this.mode === 'ranking') {
      this.loadPointsRanking();
    }
  },
  methods: {
    reload() {
      if (this.mode === 'history') {
        this.pointsPage = 1;
        this.loadPointsHistory();
      } else if (this.mode === 'ranking') {
        this.loadPointsRanking();
      }
    },
    async loadPointsHistory() {
      if (!this.userId) return;
      this.pointsLoading = true;
      try {
        const response = await request.get(`/points/log/${this.userId}`, {
          params: {
            page: this.pointsPage,
            size: this.pageSize
          }
        });
        this.pointsHistory = response.records;
        this.pointsTotal = response.total;
        this.signedInToday = this.pointsHistory.some(log => {
          const t = new Date(log.createTime);
          const now = new Date();
          return log.reason === '每日签到' &&
                 t.getFullYear() === now.getFullYear() &&
                 t.getMonth() === now.getMonth() &&
                 t.getDate() === now.getDate();
        });
      } finally {
        this.pointsLoading = false;
      }
    },
    async loadPointsRanking() {
      this.rankingLoading = true;
      try {
        const res = await request.get('/points/ranking', { params: { limit: 50 }});
        this.pointsRanking = res || [];
      } finally {
        this.rankingLoading = false;
      }
    },
    async signInDaily() {
      if (!this.userId) return;
      try {
        await request.post('/points/signin/daily', null, { params: { userId: this.userId }});
        this.$message.success('签到成功，积分+5');
        this.signedInToday = true;
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user && user.id === this.userId) {
          user.points = (user.points || 0) + 5;
          localStorage.setItem('user', JSON.stringify(user));
        }
        this.pointsPage = 1;
        await this.loadPointsHistory();
      } catch (e) {
        if (e && e.message && e.message.includes('今日已签到')) {
          this.$message.info('今日已签到');
          this.signedInToday = true;
        }
      }
    },
    handlePointsPageChange(page) {
      this.pointsPage = page;
      this.loadPointsHistory();
    },
    formatTime(time) {
      return new Date(time).toLocaleString();
    }
  }
}
</script>

<style scoped>
.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
.points-plus {
  color: #67c23a;
  font-weight: 600;
}
.points-minus {
  color: #f56c6c;
  font-weight: 600;
}
</style>
