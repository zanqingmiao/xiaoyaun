<template>
  <div class="ranking-container">
    <el-card class="ranking-card">
      <div class="ranking-header">
        <div class="title">积分榜</div>
      </div>
      <user-points-view mode="ranking" />
    </el-card>
  </div>
</template>

<script setup>
import UserPointsView from '@/components/UserPointsView.vue'
</script>

<style scoped>
.ranking-container {
  width: min(900px, calc(100% - 32px));
  margin: 18px auto 40px;
}
.ranking-card {
  border-radius: 14px;
}
.ranking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.title {
  font-size: 18px;
  font-weight: 800;
}
</style>
