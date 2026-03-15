<template>
  <div class="user-center-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="profile-card">
          <div class="user-profile">
            <div class="avatar-section">
              <el-avatar
                :size="100"
                :src="userInfo.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"
              />
              <el-button
                size="small"
                type="primary"
                @click="showAvatarUpload = true"
                class="mt"
              >
                更换头像
              </el-button>
            </div>

            <div class="user-info">
              <h2>{{ userInfo.username }}</h2>
              <p class="student-id">学号：{{ userInfo.studentId || '未设置' }}</p>

              <div class="score-section">
                <div class="score-item">
                  <span class="score-label">信用分</span>
                  <span class="score-value credit">{{ userInfo.creditScore || 100 }}</span>
                </div>
                <div class="score-item">
                  <span class="score-label">积分</span>
                  <span class="score-value points">{{ userInfo.points || 0 }}</span>
                </div>
              </div>

              <el-button
                type="primary"
                @click="showEditDialog = true"
                class="mt-lg"
              >
                编辑资料
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="18">
        <el-tabs v-model="activeTab" type="border-card">
          <el-tab-pane label="我的物品" name="items">
            <div class="tab-content">
              <el-table
                :data="myItems"
                style="width: 100%"
                v-loading="itemsLoading"
              >
                <el-table-column prop="title" label="标题" min-width="150" />
                <el-table-column prop="price" label="价格" width="100">
                  <template #default="scope">
                    ¥{{ scope.row.price }}
                  </template>
                </el-table-column>
                <el-table-column prop="category" label="分类" width="100" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getItemStatusType(scope.row.status)">
                      {{ getItemStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="createTime" label="发布时间" width="150">
                  <template #default="scope">
                    {{ formatTime(scope.row.createTime) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="220">
                  <template #default="scope">
                    <el-button
                      size="small"
                      @click="viewItem(scope.row.id)"
                    >
                      查看
                    </el-button>
                    <el-button
                      v-if="scope.row.status === 1"
                      size="small"
                      type="warning"
                      style="margin-left: 8px"
                      @click="unpublishItem(scope.row.id)"
                    >
                      下架
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="pagination-wrapper">
                <el-pagination
                  @current-change="handleItemPageChange"
                  :current-page="itemsPage"
                  :page-size="pageSize"
                  :total="itemsTotal"
                  layout="prev, pager, next, total"
                />
              </div>
            </div>
          </el-tab-pane>


          <el-tab-pane label="我的订单" name="orders">
            <div class="tab-content">
              <el-table
                :data="myOrders"
                style="width: 100%"
                v-loading="ordersLoading"
              >
                <el-table-column prop="order.id" label="订单ID" width="100" />
                <el-table-column label="物品信息" min-width="200">
                  <template #default="scope">
                    <div v-if="scope.row.item">
                      <div>{{ scope.row.item.title }}</div>
                      <div class="item-price">¥{{ scope.row.item.price }}</div>
                      <div v-if="scope.row.pointsUsed > 0" class="points-info">
                        <span class="points-used">积分抵扣: {{ scope.row.pointsUsed }}分 (-¥{{ scope.row.pointsDiscount }})</span>
                        <br>
                        <span class="actual-payment">实付: ¥{{ scope.row.actualPayment }}</span>
                      </div>
                    </div>
                    <div v-else class="item-deleted">
                      物品信息不可用
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="交易对象" width="120">
                  <template #default="scope">
                    <div v-if="scope.row.buyer && scope.row.seller">
                      {{ scope.row.order.buyerId === userInfo.id ? scope.row.seller.username : scope.row.buyer.username }}
                    </div>
                    <div v-else class="user-unavailable">
                      用户信息不可用
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="order.status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getOrderStatusType(scope.row.order.status)">
                      {{ getOrderStatusText(scope.row.order.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="order.createTime" label="创建时间" width="150">
                  <template #default="scope">
                    {{ formatTime(scope.row.order.createTime) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="320">
                  <template #default="scope">
                    <el-button
                      v-if="scope.row.order.status === 0 && scope.row.order.sellerId === userInfo.id"
                      size="small"
                      type="success"
                      @click="completeOrder(scope.row.order.id)"
                    >
                      确认完成
                    </el-button>
                    <el-button
                      v-if="scope.row.order.status === 0"
                      size="small"
                      type="danger"
                      @click="cancelOrder(scope.row.order.id)"
                    >
                      取消
                    </el-button>
                    <el-button
                      v-if="scope.row.order.status === 1"
                      size="small"
                      type="primary"
                      @click="openReview(scope.row)"
                      :disabled="reviewedByMe[scope.row.order.id]"
                      style="margin-left: 8px"
                    >
                      {{ reviewedByMe[scope.row.order.id] ? '已评价' : '评价对方' }}
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>

              <div class="pagination-wrapper">
                <el-pagination
                  @current-change="handleOrderPageChange"
                  :current-page="ordersPage"
                  :page-size="pageSize"
                  :total="ordersTotal"
                  layout="prev, pager, next, total"
                />
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="积分记录" name="points">
            <div class="tab-content">
              <user-points-view ref="pointsViewRef" :user-id="userInfo.id" mode="history" :page-size="pageSize" />
            </div>
          </el-tab-pane>
<!---->

        </el-tabs>
      </el-col>
    </el-row>

    <!-- 编辑资料对话框 -->
    <el-dialog v-model="showEditDialog" title="编辑资料" width="500px">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="editForm.username" />
        </el-form-item>
        <el-form-item label="学号">
          <el-input v-model="editForm.studentId" />
        </el-form-item>
        <el-form-item label="校区">
          <el-select v-model="editForm.campus" placeholder="请选择校区" style="width: 100%">
            <el-option label="本部" value="本部" />
            <el-option label="东校区" value="东校区" />
            <el-option label="西校区" value="西校区" />
            <el-option label="南校区" value="南校区" />
            <el-option label="北校区" value="北校区" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="updateUserInfo">保存</el-button>
      </template>
    </el-dialog>

    <!-- 头像上传对话框 -->
    <el-dialog v-model="showAvatarUpload" title="更换头像" width="400px">
      <el-upload
        :action="uploadUrl"
        :on-success="handleAvatarSuccess"
        :before-upload="beforeAvatarUpload"
        :show-file-list="false"
        drag
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传jpg/png文件，且不超过2MB
          </div>
        </template>
      </el-upload>
    </el-dialog>

    <!-- 匿名评价对话框 -->
    <el-dialog v-model="showReviewDialog" title="匿名评价" width="480px">
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="评分">
          <el-rate v-model="reviewForm.score" :max="5" />
        </el-form-item>
        <el-form-item label="评论">
          <el-input
            v-model="reviewForm.comment"
            type="textarea"
            :rows="4"
            placeholder="说说这次交易体验（可选）"
          />
        </el-form-item>
        <el-alert
          title="系统会对评价进行匿名处理，对方无法看到你的身份"
          type="info"
          show-icon
          :closable="false"
        />
      </el-form>
      <template #footer>
        <el-button @click="showReviewDialog = false">取消</el-button>
        <el-button type="primary" :loading="reviewSubmitting" @click="submitReview">提交评价</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'
import UserPointsView from '@/components/UserPointsView.vue'

export default {
  name: 'UserCenter',
  components: {
    UserPointsView
  },
  data() {
    return {
      userInfo: {},
      gameProfile: null,
      activeTab: 'items',

      // 我的物品
      myItems: [],
      itemsLoading: false,
      itemsPage: 1,
      itemsTotal: 0,

      // 我的收藏
      myFavorites: [],
      favoritesLoading: false,
      favoritesPage: 1,
      favoritesTotal: 0,

      // 我的订单
      myOrders: [],
      ordersLoading: false,
      ordersPage: 1,
      ordersTotal: 0,

      // 积分相关移至子组件

      pageSize: 10,

      // 对话框
      showEditDialog: false,
      showAvatarUpload: false,
      editForm: {},
      uploadUrl: '/user/upload-avatar'
      ,
      showReviewDialog: false,
      reviewForm: { score: 5, comment: '' },
      reviewSubmitting: false,
      currentReviewOrder: null,
      reviewedByMe: {}
    }
  },
  mounted() {
    this.loadUserInfo();
    this.loadMyItems();
    if (this.$route && this.$route.query && this.$route.query.tab) {
      this.activeTab = this.$route.query.tab;
    }
  },
    watch: {
    activeTab(newTab) {
      if (newTab === 'orders' && this.myOrders.length === 0) {
        this.loadMyOrders();
      } else if (newTab === 'favorites' && this.myFavorites.length === 0) {
        this.loadMyFavorites();
      } else if (newTab === 'points') {
        this.$nextTick(() => {
          if (this.$refs.pointsViewRef && this.$refs.pointsViewRef.reload) {
            this.$refs.pointsViewRef.reload();
          }
        });
      }
    }
  },
  computed: {
    expPercentage() {
      if (!this.gameProfile || !this.gameProfile.nextLevelExp) return 0;
      return Math.min(100, (this.gameProfile.experience / this.gameProfile.nextLevelExp) * 100);
    }
  },
  methods: {
    loadUserInfo() {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.id) {
        this.userInfo = user;
        this.editForm = { ...user };
      } else {
        this.$message.error('请先登录');
        this.$router.push('/login');
      }
    },

    async loadMyItems() {
      this.itemsLoading = true;
      try {
        const response = await request.get('/item/my', {
          params: {
            userId: this.userInfo.id,
            page: this.itemsPage,
            size: this.pageSize
          }
        });

        this.myItems = response.records;
        this.itemsTotal = response.total;
      } catch (error) {
        console.error('Load items error:', error);
        this.$message.error('加载物品失败');
      } finally {
        this.itemsLoading = false;
      }
    },

    async loadMyFavorites() {
      this.favoritesLoading = true;
      try {
        const response = await request.get('/favorite/my', {
          params: {
            userId: this.userInfo.id,
            page: this.favoritesPage,
            size: this.pageSize
          }
        });

        this.myFavorites = response.records;
        this.favoritesTotal = response.total;
      } catch (error) {
        console.error('Load favorites error:', error);
        this.$message.error('加载收藏失败');
      } finally {
        this.favoritesLoading = false;
      }
    },

    async loadMyOrders() {
      this.ordersLoading = true;
      try {
        const response = await request.get('/order/my', {
          params: {
            userId: this.userInfo.id,
            page: this.ordersPage,
            size: this.pageSize
          }
        });

        // 新的API返回的是OrderDetailDTO对象，包含完整的订单信息
        this.myOrders = response.records;
        this.ordersTotal = response.total;
      } catch (error) {
        console.error('Load orders error:', error);
        this.$message.error('加载订单失败');
      } finally {
        this.ordersLoading = false;
      }
    },

    async updateUserInfo() {
      try {
        await request.put('/user/update', this.editForm);
        // 以服务端为准刷新最新资料
        const latest = await request.get(`/user/${this.editForm.id}`);
        this.$message.success('资料更新成功');
        this.userInfo = { ...latest };
        this.editForm = { ...latest };
        localStorage.setItem('user', JSON.stringify(this.userInfo));
        this.showEditDialog = false;
      } catch (error) {
        console.error('Update user error:', error);
        this.$message.error('网络错误');
      }
    },

    async completeOrder(orderId) {
      try {
        await request.put(`/order/${orderId}/complete`);
        this.$message.success('订单已完成');
        this.loadMyOrders();
      } catch (error) {
        console.error('Complete order error:', error);
        this.$message.error('网络错误');
      }
    },

    async cancelOrder(orderId) {
      try {
        await this.$confirm('确定要取消这个订单吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });

        await request.put(`/order/${orderId}/cancel`);
        this.$message.success('订单已取消');
        this.loadMyOrders();
      } catch (error) {
        if (error !== 'cancel') {
          console.error('Cancel order error:', error);
          this.$message.error('网络错误');
        }
      }
    },

    async openReview(orderDetail) {
      try {
        const orderId = orderDetail.order.id;
        // 查询该订单已有评价，判断我是否已评过
        const list = await request.get(`/review/order/${orderId}`);
        const myReviewed = Array.isArray(list) && list.some(r => r.reviewerId === this.userInfo.id);
        this.$set ? this.$set(this.reviewedByMe, orderId, myReviewed) : (this.reviewedByMe[orderId] = myReviewed);
        if (myReviewed) {
          this.$message.info('您已评价过该订单');
          return;
        }
        this.currentReviewOrder = orderDetail;
        this.reviewForm = { score: 5, comment: '' };
        this.showReviewDialog = true;
      } catch (e) {
        console.error('Open review error:', e);
        this.$message.error('加载评价信息失败');
      }
    },

    async submitReview() {
      if (!this.currentReviewOrder) return;
      if (!this.reviewForm.score || this.reviewForm.score < 1 || this.reviewForm.score > 5) {
        this.$message.error('请给出 1-5 分评分');
        return;
      }
      this.reviewSubmitting = true;
      try {
        const order = this.currentReviewOrder.order;
        const revieweeId = order.buyerId === this.userInfo.id ? order.sellerId : order.buyerId;
        await request.post('/review/submit', {
          orderId: order.id,
          reviewerId: this.userInfo.id,
          revieweeId,
          score: this.reviewForm.score,
          comment: this.reviewForm.comment
        });
        this.$message.success('评价成功（匿名展示）');
        this.$set ? this.$set(this.reviewedByMe, order.id, true) : (this.reviewedByMe[order.id] = true);
        this.showReviewDialog = false;
      } catch (e) {
        console.error('Submit review error:', e);
      } finally {
        this.reviewSubmitting = false;
      }
    },

    beforeAvatarUpload(file) {
      const isImage = file.type.startsWith('image/');
      const isLt2M = file.size / 1024 / 1024 < 2;

      if (!isImage) {
        this.$message.error('只能上传图片文件!');
        return false;
      }
      if (!isLt2M) {
        this.$message.error('图片大小不能超过 2MB!');
        return false;
      }
      return true;
    },

    handleAvatarSuccess(response) {
      if (response.code === 200) {
        this.userInfo.avatar = response.data;
        this.editForm.avatar = response.data;
        localStorage.setItem('user', JSON.stringify(this.userInfo));
        this.$message.success('头像更新成功');
        this.showAvatarUpload = false;
      } else {
        this.$message.error(response.message || '上传失败');
      }
    },

    viewItem(itemId) {
      this.$router.push(`/item/${itemId}`);
    },

    handleItemPageChange(page) {
      this.itemsPage = page;
      this.loadMyItems();
    },

    handleFavoritePageChange(page) {
      this.favoritesPage = page;
      this.loadMyFavorites();
    },

    handleOrderPageChange(page) {
      this.ordersPage = page;
      this.loadMyOrders();
    },

    handlePointsPageChange(page) {
      this.pointsPage = page;
      this.loadPointsHistory();
    },

    getItemStatusType(status) {
      const types = { 0: 'info', 1: 'success', 2: 'warning', 3: 'success' };
      return types[status] || 'info';
    },

    getItemStatusText(status) {
      const texts = { 0: '已下架', 1: '上架中', 2: '已售出', 3: '已交换' };
      return texts[status] || '未知';
    },

    getOrderStatusType(status) {
      const types = { 0: 'warning', 1: 'success', 2: 'info' };
      return types[status] || 'info';
    },

    getOrderStatusText(status) {
      const texts = { 0: '待处理', 1: '已完成', 2: '已取消' };
      return texts[status] || '未知';
    },

    formatTime(time) {
      return new Date(time).toLocaleString();
    },

    async loadGameProfile() {
      try {
        const response = await request.get(`/game/user/${this.userInfo.id}/profile`);
        this.gameProfile = response;
      } catch (error) {
        console.error('Load game profile error:', error);
        // 不显示错误消息，因为游戏化功能可能还未完全启用
      }
    },

    getBadgeType(rarity) {
      const types = {
        1: '',
        2: 'success',
        3: 'warning',
        4: 'danger',
        5: 'info'
      };
      return types[rarity] || '';
    },

    viewAllBadges() {
      // 可以跳转到专门的勋章页面或显示弹窗
      this.$message.info('勋章详情功能开发中');
    },

    viewAllTasks() {
      // 跳转到任务中心页面
      this.$router.push('/tasks');
    },

    async unpublishItem(itemId) {
      try {
        await this.$confirm('确定要下架该物品吗？下架后将不再公开展示。', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
        await request.put(`/item/${itemId}/unpublish`, {}, { params: { userId: this.userInfo.id } });
        this.$message.success('物品已下架');
        this.loadMyItems();
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('下架失败');
        }
      }
    }
  }
}
</script>

<style scoped>
.user-center-container {
  width: min(1200px, calc(100% - 32px));
  margin: 18px auto 40px;
  padding: 0;
}

.profile-card {
  height: fit-content;
  border-radius: 16px;
  overflow: hidden;
}

.user-profile {
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 20px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.user-info {
  width: 100%;
}

.user-info h2 {
  margin: 0;
  color: var(--text-primary);
  font-size: 22px;
  font-weight: 800;
}

.student-id {
  color: var(--text-secondary);
  font-size: 14px;
  margin: 8px 0 0;
}

.score-section {
  display: flex;
  gap: 12px;
  margin: 20px 0 0;
  width: 100%;
}

.score-item {
  flex: 1;
  padding: 16px 8px;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  transition: transform 0.2s;
}

.score-item:hover {
  transform: translateY(-2px);
}

.score-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.score-value {
  display: block;
  font-size: 24px;
  font-weight: 900;
}

.score-value.credit {
  color: #f87171;
}

.score-value.points {
  color: #fbbf24;
}

.tab-content {
  padding: 24px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.item-price {
  font-size: 12px;
  color: #e74c3c;
  font-weight: 600;
}

.points-plus {
  color: #67c23a;
  font-weight: 600;
}

.points-minus {
  color: #f56c6c;
  font-weight: 600;
}

.points-info {
  margin-top: 4px;
  font-size: 12px;
}

.points-used {
  color: #409eff;
  font-weight: 500;
}

.actual-payment {
  color: #e74c3c;
  font-weight: 600;
}

.item-deleted, .user-unavailable {
  color: #999;
  font-style: italic;
  font-size: 12px;
}

.mt {
  margin-top: 2px;
}

.mt-lg {
  margin-top: 14px;
}

/* 游戏化样式 */
.game-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}

.level-info {
  text-align: center;
  margin-bottom: 16px;
}

.level-badge {
  display: inline-block;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 600;
  margin-bottom: 8px;
}

.level-text {
  font-size: 16px;
}

.exp-bar {
  width: 100%;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 4px;
}

.exp-progress {
  height: 100%;
  background: linear-gradient(90deg, #fbbf24, #f59e0b);
  transition: width 0.3s ease;
}

.exp-text {
  font-size: 12px;
  color: var(--text-secondary);
}

.badges-preview {
  margin-top: 16px;
}

.badges-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.badges-list {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.badge-tag {
  font-size: 11px;
}

.mt-20 {
  margin-top: 20px;
}

.stat-card {
  text-align: center;
  border-radius: 12px;
}

.stat-item {
  padding: 16px;
}

.stat-value {
  font-size: 32px;
  font-weight: 800;
  color: #667eea;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
  margin-bottom: 4px;
}

.stat-rank {
  font-size: 12px;
  color: var(--text-secondary);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.badges-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.badge-item {
  padding: 12px;
  border-radius: 8px;
  border: 2px solid;
  text-align: center;
  transition: transform 0.2s;
}

.badge-item:hover {
  transform: translateY(-2px);
}

.badge-item.rarity-1 {
  border-color: #d1d5db;
  background: #f9fafb;
}

.badge-item.rarity-2 {
  border-color: #10b981;
  background: #ecfdf5;
}

.badge-item.rarity-3 {
  border-color: #f59e0b;
  background: #fffbeb;
}

.badge-item.rarity-4 {
  border-color: #ef4444;
  background: #fef2f2;
}

.badge-item.rarity-5 {
  border-color: #8b5cf6;
  background: #f5f3ff;
}

.badge-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.badge-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.badge-desc {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.badge-time {
  font-size: 11px;
  color: var(--text-tertiary);
}

.tasks-list {
  max-height: 300px;
  overflow-y: auto;
}

.task-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid var(--border-color);
  gap: 12px;
}

.task-item:last-child {
  border-bottom: none;
}

.task-info {
  flex: 1;
}

.task-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.task-desc {
  font-size: 12px;
  color: var(--text-secondary);
}

.task-progress {
  width: 120px;
  text-align: center;
}

.progress-text {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.task-reward {
  min-width: 80px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .user-center-container {
    width: calc(100% - 24px);
    margin: 12px auto 28px;
  }

  .el-row {
    flex-direction: column;
  }

  .el-col {
    width: 100% !important;
    margin-bottom: 20px;
  }

  .user-profile {
    grid-template-columns: 1fr;
    text-align: center;
  }
}
</style>
