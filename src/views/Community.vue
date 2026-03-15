<template>
  <div class="community-container">
    <el-card class="community-card">
      <template #header>
        <div class="community-header">
          <h2>闲置圈</h2>
          <el-button type="primary" @click="showPublishDialog = true">
            <el-icon><Plus /></el-icon>
            发布动态
          </el-button>
          <el-button type="success" @click="showGameDialog = true" style="margin-left: 8px">
            小游戏
          </el-button>
        </div>
      </template>

      <div class="post-list" v-loading="loading">
        <div v-for="post in posts" :key="post.id" class="post-item">
          <div class="post-header">
            <div class="user-info">
              <el-avatar :size="40" :src="post.userAvatar || '/default-avatar.jpg'" />
              <div class="user-details">
                <div class="username">{{ post.username }}</div>
                <div class="post-time">{{ formatTime(post.createTime) }}</div>
              </div>
            </div>
          </div>

          <div class="post-content">
            <h3 class="post-title">{{ post.title }}</h3>
            <p>{{ post.content }}</p>
            <div v-if="post.images" class="post-images">
              <el-image
                v-for="(image, index) in parseImages(post.images)"
                :key="index"
                :src="image"
                fit="cover"
                class="post-image"
                :preview-src-list="parseImages(post.images)"
              />
            </div>
          </div>

          <div class="post-actions">
            <el-button
              :type="post.isLiked ? 'primary' : 'default'"
              size="small"
              @click="toggleLike(post)"
            >
              <el-icon><Star /></el-icon>
              {{ post.likeCount || 0 }}
            </el-button>
            <el-button size="small" @click="showComments(post)">
              <el-icon><ChatDotRound /></el-icon>
              {{ post.commentCount || 0 }}
            </el-button>
            <el-button size="small" type="danger" @click="reportPost(post.id)">
              <el-icon><Warning /></el-icon>
              举报
            </el-button>
          </div>

          <!-- 评论区域 -->
          <div v-if="post.showComments" class="comments-section">
            <div class="comment-input">
              <el-input
                v-model="post.newComment"
                type="textarea"
                :rows="2"
                placeholder="写下你的评论..."
                @keydown.enter.exact="submitComment(post)"
              />
              <el-button
                type="primary"
                size="small"
                @click="submitComment(post)"
                :disabled="!post.newComment?.trim()"
                style="margin-top: 8px"
              >
                发表评论
              </el-button>
            </div>

            <div class="comments-list">
              <div v-for="comment in post.comments" :key="comment.id" class="comment-item">
                <el-avatar :size="24" :src="comment.userAvatar || '/default-avatar.jpg'" />
                <div class="comment-content">
                  <div class="comment-header">
                    <span class="comment-username">{{ comment.username }}</span>
                    <span class="comment-time">{{ formatTime(comment.createTime) }}</span>
                  </div>
                  <p class="comment-text">{{ comment.content }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="posts.length === 0 && !loading" class="no-posts">
          <el-empty description="暂无动态，快来发布第一条吧！" />
        </div>
      </div>

      <div class="pagination">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="total"
          :page-size="pageSize"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 发布动态对话框 -->
    <el-dialog v-model="showPublishDialog" title="发布动态" width="600px">
      <el-form :model="publishForm" :rules="publishRules" ref="publishFormRef">
        <el-form-item label="标题" prop="title">
          <el-input
            v-model="publishForm.title"
            placeholder="给动态起个标题吧..."
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input
            v-model="publishForm.content"
            type="textarea"
            :rows="4"
            placeholder="分享你的想法..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="图片">
          <el-upload
            v-model:file-list="publishForm.imageList"
            action="/api/item/upload"
            list-type="picture-card"
            :on-success="handleUploadSuccess"
            :on-remove="handleUploadRemove"
            :limit="9"
            accept="image/*"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showPublishDialog = false">取消</el-button>
        <el-button type="primary" @click="submitPost" :loading="publishing">
          发布
        </el-button>
      </template>
    </el-dialog>

    <!-- 举报对话框 -->
    <el-dialog v-model="showReportDialog" title="举报动态" width="400px">
      <el-form :model="reportForm" :rules="reportRules" ref="reportFormRef">
        <el-form-item label="举报原因" prop="reason">
          <el-select v-model="reportForm.reason" placeholder="请选择举报原因">
            <el-option label="垃圾信息" value="垃圾信息" />
            <el-option label="违法违规" value="违法违规" />
            <el-option label="虚假信息" value="虚假信息" />
            <el-option label="恶意骚扰" value="恶意骚扰" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="详细说明">
          <el-input
            v-model="reportForm.description"
            type="textarea"
            :rows="3"
            placeholder="请详细说明举报原因..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showReportDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReport" :loading="reporting">
          提交举报
        </el-button>
      </template>
    </el-dialog>
  </div>
    <!-- 小游戏对话框 -->
    <el-dialog v-model="showGameDialog" title="三子棋" width="360px">
      <div class="game-board">
        <div
          class="cell"
          v-for="(v, idx) in gameBoard"
          :key="idx"
          @click="playCell(idx)"
        >
          {{ v }}
        </div>
      </div>
      <div class="game-status">
        <span v-if="!gameOver">当前：{{ currentTurn === 'X' ? '我' : '电脑' }}</span>
        <span v-else>{{ winnerText }}</span>
      </div>
      <template #footer>
        <el-button @click="resetGame">重来</el-button>
        <el-button type="primary" @click="showGameDialog = false">关闭</el-button>
      </template>
    </el-dialog>
</template>

<script>
import { Plus, Star, ChatDotRound, Warning } from '@element-plus/icons-vue'
import request from '@/utils/request'

export default {
  name: 'Community',
  components: {
    Plus,
    Star,
    ChatDotRound,
    Warning
  },
  data() {
    return {
      posts: [],
      loading: false,
      total: 0,
      currentPage: 1,
      pageSize: 10,

      showPublishDialog: false,
      publishing: false,
      publishForm: {
        title: '',
        content: '',
        imageList: [],
        images: []
      },
      publishRules: {
        title: [
          { required: true, message: '请输入动态标题', trigger: 'blur' },
          { min: 2, max: 100, message: '标题长度在 2 到 100 个字符', trigger: 'blur' }
        ],
        content: [
          { required: true, message: '请输入动态内容', trigger: 'blur' },
          { min: 1, max: 500, message: '内容长度在 1 到 500 个字符', trigger: 'blur' }
        ]
      },

      showReportDialog: false,
      reporting: false,
      reportForm: {
        postId: null,
        reason: '',
        description: ''
      },
      reportRules: {
        reason: [
          { required: true, message: '请选择举报原因', trigger: 'change' }
        ]
      },

      currentUserId: null,
      showGameDialog: false,
      gameBoard: Array(9).fill(''),
      currentTurn: 'X',
      gameOver: false,
      winner: ''
    }
  },
  mounted() {
    this.initUser();
    this.loadPosts();
  },
  methods: {
    initUser() {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.id) {
        this.currentUserId = user.id;
      } else {
        this.$message.error('请先登录');
        this.$router.push('/login');
      }
    },

    async loadPosts() {
      this.loading = true;
      try {
        const response = await request.get('/posts', {
          params: {
            page: this.currentPage,
            size: this.pageSize,
            userId: this.currentUserId
          }
        });

        // 检查响应数据结构
        console.log('Posts response:', response);

        // 处理不同的响应格式
        let posts = [];
        let total = 0;

        if (response && response.records) {
          // MyBatis Plus Page 格式
          posts = response.records;
          total = response.total;
        } else if (Array.isArray(response)) {
          // 直接数组格式
          posts = response;
          total = response.length;
        } else {
          console.warn('Unexpected response format:', response);
        }

        // 初始化每个帖子的状态属性
        this.posts = posts.map(post => ({
          ...post,
          showComments: false,
          newComment: '',
          comments: post.comments || [],
          isLiked: post.isLiked || false,
          likeCount: post.likes || 0, // 注意：后端字段是 likes
          commentCount: post.commentCount || 0
        }));
        this.total = total;
      } catch (error) {
        console.error('Load posts error:', error);
        this.$message.error('加载帖子失败');
      } finally {
        this.loading = false;
      }
    },

    async showComments(post) {
      post.showComments = !post.showComments;

      // 确保 comments 已经初始化
      if (!post.comments) post.comments = [];

      if (post.showComments && post.comments.length === 0) {
        try {
          const data = await request.get(`/posts/${post.id}/comments`);
          // 这里的 data 可能是 records 数组，也可能是直接的数组
          const commentList = data.records || (Array.isArray(data) ? data : []);
          post.comments = commentList;
        } catch (error) {
          console.error('Load comments error:', error);
          this.$message.error('加载评论失败');
        }
      }
    },

    async submitComment(post) {
      if (!post.newComment?.trim()) return;

      // 确保 comments 已经初始化
      if (!post.comments) post.comments = [];

      try {
        const data = await request.post(`/posts/${post.id}/comments`, {
          userId: this.currentUserId,
          content: post.newComment.trim()
        });

        // 后端返回的可能是完整的评论对象
        post.comments.unshift(data);
        post.commentCount = (post.commentCount || 0) + 1;
        post.newComment = '';
        this.$message.success('评论成功');
      } catch (error) {
        console.error('Submit comment error:', error);
        this.$message.error('评论失败');
      }
    },

    async toggleLike(post) {
      try {
        await request.post(`/posts/${post.id}/like`, {}, {
          params: { userId: this.currentUserId }
        });

        post.isLiked = !post.isLiked;
        post.likeCount = post.isLiked
          ? (post.likeCount || 0) + 1
          : Math.max((post.likeCount || 0) - 1, 0);
      } catch (error) {
        console.error('Toggle like error:', error);
        this.$message.error('操作失败');
      }
    },

    async submitPost() {
      if (!this.$refs.publishFormRef) return;

      this.$refs.publishFormRef.validate(async (valid) => {
        if (!valid) return;

        this.publishing = true;
        try {
          await request.post('/posts', {
            userId: this.currentUserId,
            title: this.publishForm.title,
            content: this.publishForm.content,
            images: JSON.stringify(this.publishForm.images)
          });

          this.$message.warning('等待审核');
          this.showPublishDialog = false;
          this.resetPublishForm();
          this.loadPosts();
        } catch (error) {
          console.error('Submit post error:', error);
          this.$message.error('发布失败');
        } finally {
          this.publishing = false;
        }
      });
    },

    handleUploadSuccess(response, file) {
      if (response.code === 200) {
        this.publishForm.images.push(response.data);
      }
    },

    handleUploadRemove(file) {
      const index = this.publishForm.images.findIndex(img => img === file.response?.data);
      if (index > -1) {
        this.publishForm.images.splice(index, 1);
      }
    },

    resetPublishForm() {
      this.publishForm = {
        title: '',
        content: '',
        imageList: [],
        images: []
      };
      if (this.$refs.publishFormRef) {
        this.$refs.publishFormRef.resetFields();
      }
    },

    resetGame() {
      this.gameBoard = Array(9).fill('');
      this.currentTurn = 'X';
      this.gameOver = false;
      this.winner = '';
    },

    playCell(idx) {
      if (this.gameOver) return;
      if (this.gameBoard[idx]) return;
      if (this.currentTurn !== 'X') return;
      this.$set ? this.$set(this.gameBoard, idx, 'X') : (this.gameBoard.splice(idx, 1, 'X'));
      if (this.checkWin('X')) {
        this.gameOver = true;
        this.winner = 'X';
        this.onWin();
        return;
      }
      if (this.gameBoard.every(v => v)) {
        this.gameOver = true;
        this.winner = 'D';
        return;
      }
      this.currentTurn = 'O';
      setTimeout(() => {
        this.aiMove();
      }, 300);
    },

    aiMove() {
      if (this.gameOver) return;
      const empty = this.gameBoard.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      if (empty.length === 0) {
        this.gameOver = true;
        this.winner = 'D';
        return;
      }
      const choice = empty[Math.floor(Math.random() * empty.length)];
      this.$set ? this.$set(this.gameBoard, choice, 'O') : (this.gameBoard.splice(choice, 1, 'O'));
      if (this.checkWin('O')) {
        this.gameOver = true;
        this.winner = 'O';
        this.currentTurn = 'X';
        return;
      }
      if (this.gameBoard.every(v => v)) {
        this.gameOver = true;
        this.winner = 'D';
        this.currentTurn = 'X';
        return;
      }
      this.currentTurn = 'X';
    },

    checkWin(p) {
      const b = this.gameBoard;
      const lines = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
      ];
      return lines.some(([a,bi,c]) => b[a] === p && b[bi] === p && b[c] === p);
    },

    async onWin() {
      try {
        if (!this.currentUserId) return;
        await request.post('/points/add', null, {
          params: { userId: this.currentUserId, points: 1, reason: '社区小游戏胜利' }
        });
        this.$message.success('胜利，积分+1');
      } catch (e) {
      }
    },

    reportPost(postId) {
      this.reportForm.postId = postId;
      this.showReportDialog = true;
    },

    async submitReport() {
      if (!this.$refs.reportFormRef) return;

      this.$refs.reportFormRef.validate(async (valid) => {
        if (!valid) return;

        this.reporting = true;
        try {
          await request.post('/reports', {
            reporterId: this.currentUserId,
            targetType: 'post',
            targetId: this.reportForm.postId,
            reason: this.reportForm.reason,
            description: this.reportForm.description
          });

          this.$message.success('举报提交成功');
          this.showReportDialog = false;
          this.resetReportForm();
        } catch (error) {
          console.error('Submit report error:', error);
          this.$message.error('举报提交失败');
        } finally {
          this.reporting = false;
        }
      });
    },

    resetReportForm() {
      this.reportForm = {
        postId: null,
        reason: '',
        description: ''
      };
      if (this.$refs.reportFormRef) {
        this.$refs.reportFormRef.resetFields();
      }
    },

    handlePageChange(page) {
      this.currentPage = page;
      this.loadPosts();
    },

    parseImages(images) {
      if (!images) return [];
      try {
        return JSON.parse(images);
      } catch {
        return [];
      }
    },

    formatTime(time) {
      if (!time) return '';
      const date = new Date(time);
      const now = new Date();
      const diff = now - date;

      if (diff < 60000) { // 1分钟内
        return '刚刚';
      } else if (diff < 3600000) { // 1小时内
        return `${Math.floor(diff / 60000)}分钟前`;
      } else if (diff < 86400000) { // 24小时内
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      } else {
        return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
      }
    }
  },
  computed: {
    winnerText() {
      if (this.winner === 'X') return '你赢了';
      if (this.winner === 'O') return '电脑赢了';
      if (this.winner === 'D') return '平局';
      return '';
    }
  }
}
</script>

<style scoped>
.community-container {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 20px;
}

.community-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.community-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.post-list {
  min-height: 400px;
  margin-top: 20px;
}

.post-item {
  background: #fff;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  padding: 24px;
  margin-bottom: 20px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.post-item:hover {
  box-shadow: var(--shadow-md);
}

.post-header {
  margin-bottom: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  flex: 1;
}

.username {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 15px;
}

.post-time {
  font-size: 12px;
  color: var(--text-secondary);
}

.post-title {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.post-content {
  margin-bottom: 16px;
}

.post-content p {
  line-height: 1.6;
  color: var(--text-primary);
  margin-bottom: 12px;
  white-space: pre-wrap;
}

.post-images {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px;
}

.post-image {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  cursor: zoom-in;
}

.post-actions {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 20px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f5f7fa;
  color: var(--el-color-primary);
}

.action-btn.active {
  color: var(--el-color-primary);
  background: #ecf5ff;
}

.action-btn.report:hover {
  color: var(--el-color-danger);
  background: #fef0f0;
}

/* 评论区域 */
.comments-section {
  margin-top: 20px;
  background: #f9fafb;
  border-radius: 12px;
  padding: 16px;
}

.comment-input {
  margin-bottom: 20px;
}

.comment-item {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.comment-item:last-child {
  margin-bottom: 0;
}

.comment-content {
  flex: 1;
}

.comment-header {
  margin-bottom: 4px;
}

.comment-username {
  font-weight: 600;
  font-size: 13px;
  color: var(--text-primary);
  margin-right: 8px;
}

.comment-time {
  font-size: 11px;
  color: var(--text-secondary);
}

.comment-text {
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-primary);
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.game-board {
  display: grid;
  grid-template-columns: repeat(3, 80px);
  grid-gap: 0;
  justify-content: center;
  margin: 12px auto;
}
.cell {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  border-right: 2px solid var(--border-color);
  border-bottom: 2px solid var(--border-color);
  border-radius: 0;
  cursor: pointer;
  user-select: none;
}
.cell:nth-child(3n) {
  border-right: none;
}
.cell:nth-last-child(-n+3) {
  border-bottom: none;
}
.game-status {
  text-align: center;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .community-container {
    padding: 16px 12px;
  }


  .post-images {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
