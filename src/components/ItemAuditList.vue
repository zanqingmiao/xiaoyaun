<template>
  <div class="item-audit-list">
    <div class="toolbar">
      <el-button type="primary" @click="refreshList">刷新列表</el-button>
      <span class="total-count">待审核商品: {{ total }} 个</span>
    </div>
    
    <el-table :data="items" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column label="商品图片" width="100" align="center">
        <template #default="scope">
          <el-image
            v-if="scope.row.images"
            style="width: 50px; height: 50px; border-radius: 4px"
            :src="getPrimaryImage(scope.row.images)"
            :preview-src-list="[getPrimaryImage(scope.row.images)]"
            fit="cover"
            preview-teleported
          />
          <span v-else class="no-image">无图片</span>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="商品名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="category" label="分类" width="120" align="center" />
      <el-table-column prop="price" label="价格" width="100" align="right">
        <template #default="scope">
          <span class="price">¥{{ scope.row.price }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
      <el-table-column prop="createTime" label="提交时间" width="180" :formatter="formatTime" />
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="scope">
          <el-button
            size="small"
            type="success"
            @click="approveItem(scope.row)"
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
  name: 'ItemAuditList',
  data() {
    return {
      items: [],
      loading: false,
      total: 0,
      currentPage: 1,
      pageSize: 10,
      showRejectReasonDialog: false,
      currentItem: null,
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
    this.loadItems()
  },
  methods: {
    async loadItems() {
      this.loading = true
      try {
        const response = await axios.get('/api/admin/audit/items/pending', {
          params: {
            page: this.currentPage,
            size: this.pageSize
          }
        })
        
        if (response.data.code === 200) {
          this.items = response.data.data.records || []
          this.total = response.data.data.total || 0
        } else {
          ElMessage.error(response.data.message || '加载失败')
        }
      } catch (error) {
        console.error('加载待审核商品失败:', error)
        ElMessage.error('加载失败，请稍后重试')
      } finally {
        this.loading = false
      }
    },
    
    refreshList() {
      this.currentPage = 1
      this.loadItems()
    },
    
    handlePageChange(page) {
      this.currentPage = page
      this.loadItems()
    },
    
    async approveItem(item) {
      try {
        await ElMessageBox.confirm(
          `确认批准商品 "${item.title}" 上架吗？`,
          '确认批准',
          {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'success'
          }
        )
        
        const response = await axios.put(`/api/admin/audit/items/${item.id}/approve`)
        
        if (response.data.code === 200) {
          ElMessage.success('商品审核通过')
          this.loadItems()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('批准商品失败:', error)
          ElMessage.error('操作失败，请稍后重试')
        }
      }
    },
    
    showRejectDialog(item) {
      this.currentItem = item
      this.rejectForm.reason = ''
      this.showRejectReasonDialog = true
    },
    
    async confirmReject() {
      try {
        await this.$refs.rejectFormRef.validate()
        
        const response = await axios.put(
          `/api/admin/audit/items/${this.currentItem.id}/reject`,
          null,
          {
            params: {
              reason: this.rejectForm.reason
            }
          }
        )
        
        if (response.data.code === 200) {
          ElMessage.success('商品审核拒绝')
          this.showRejectReasonDialog = false
          this.loadItems()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('拒绝商品失败:', error)
          ElMessage.error('操作失败，请稍后重试')
        }
      }
    },
    
    getPrimaryImage(images) {
      if (!images) return ''
      try {
        const imageArray = JSON.parse(images)
        return imageArray.length > 0 ? imageArray[0] : ''
      } catch (e) {
        return images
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
.item-audit-list {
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

.no-image {
  color: #999;
  font-size: 12px;
}

.price {
  color: #e74c3c;
  font-weight: bold;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>