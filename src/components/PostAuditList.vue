<template>
  <div class="post-audit-list">
    <div class="toolbar">
      <el-button type="primary" @click="refreshList">刷新列表</el-button>
      <span class="total-count">待审核帖子: {{ total }} 个</span>
    </div>
    
    <el-table :data="posts" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="content" label="内容" min-width="300" show-overflow-tooltip />
      <el-table-column prop="username" label="发布者" width="120" align="center" />
      <el-table-column prop="createTime" label="发布时间" width="180" :formatter="formatTime" />
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="scope">
          <el-button
            size="small"
            type="success"
            @click="approvePost(scope.row)"
          >
            批准
          </el-button>
          <el-button
            size="small"
            type="danger"
            @click="showRejectDialog(scope.row)"
          >
            拒绝
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <div class="pagination">
      <el-pagination
        background
        layout="total, prev, pager, next"
        :total="total"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
      />
    </div>
    
    <!-- 拒绝原因对话框 -->
    <el-dialog v-model="showRejectReasonDialog" title="拒绝原因" width="400px">
      <el-form :model="rejectForm" :rules="rejectRules" ref="rejectFormRef">
        <el-form-item label="拒绝原因" prop="reason">
          <el-input
            v-model="rejectForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRejectReasonDialog = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认拒绝</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

export default {
  name: 'PostAuditList',
  data() {
    return {
      posts: [],
      loading: false,
      total: 0,
      currentPage: 1,
      pageSize: 10,
      showRejectReasonDialog: false,
      currentPost: null,
      rejectForm: {
        reason: ''
      },
      rejectRules: {
        reason: [
          { required: true, message: '请输入拒绝原因', trigger: 'blur' },
          { min: 5, message: '拒绝原因至少5个字符', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.loadPosts()
  },
  methods: {
    async loadPosts() {
      this.loading = true
      try {
        const response = await axios.get('/api/admin/audit/posts/pending', {
          params: {
            page: this.currentPage,
            size: this.pageSize
          }
        })
        
        if (response.data.code === 200) {
          this.posts = response.data.data.records || []
          this.total = response.data.data.total || 0
        } else {
          ElMessage.error(response.data.message || '加载失败')
        }
      } catch (error) {
        console.error('加载待审核帖子失败:', error)
        ElMessage.error('加载失败，请稍后重试')
      } finally {
        this.loading = false
      }
    },
    
    refreshList() {
      this.currentPage = 1
      this.loadPosts()
    },
    
    handlePageChange(page) {
      this.currentPage = page
      this.loadPosts()
    },
    
    async approvePost(post) {
      try {
        await ElMessageBox.confirm(
          `确认批准帖子 "${post.title}" 发布吗？`,
          '确认批准',
          {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'success'
          }
        )
        
        const response = await axios.put(`/api/admin/audit/posts/${post.id}/approve`)
        
        if (response.data.code === 200) {
          ElMessage.success('帖子审核通过')
          this.loadPosts()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('批准帖子失败:', error)
          ElMessage.error('操作失败，请稍后重试')
        }
      }
    },
    
    showRejectDialog(post) {
      this.currentPost = post
      this.rejectForm.reason = ''
      this.showRejectReasonDialog = true
    },
    
    async confirmReject() {
      try {
        await this.$refs.rejectFormRef.validate()
        
        const response = await axios.put(
          `/api/admin/audit/posts/${this.currentPost.id}/reject`,
          null,
          {
            params: {
              reason: this.rejectForm.reason
            }
          }
        )
        
        if (response.data.code === 200) {
          ElMessage.success('帖子审核拒绝')
          this.showRejectReasonDialog = false
          this.loadPosts()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('拒绝帖子失败:', error)
          ElMessage.error('操作失败，请稍后重试')
        }
      }
    },
    
    formatTime(row, column, cellValue) {
      if (!cellValue) return ''
      const date = new Date(cellValue)
      return date.toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.post-audit-list {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.total-count {
  color: #666;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>