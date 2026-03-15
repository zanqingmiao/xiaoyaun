<template>
  <div class="publish-container">
    <el-card class="publish-card">
      <template #header>
        <div class="card-header">
          <div class="title">发布物品</div>
          <div class="sub">完善信息，让同学更快找到你</div>
        </div>
      </template>

      <el-form
        :model="form"
        :rules="rules"
        ref="formRef"
        label-width="100px"
      >
        <el-form-item label="标题" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入物品标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请详细描述物品信息"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="选择分类" style="width: 100%">
            <el-option label="电子产品" value="电子产品" />
            <el-option label="书籍" value="书籍" />
            <el-option label="服装" value="服装" />
            <el-option label="生活用品" value="生活用品" />
            <el-option label="运动用品" value="运动用品" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>

        <el-form-item label="标签">
          <el-input
            v-model="form.tags"
            placeholder="用逗号分隔多个标签，如：二手,9成新"
          />
        </el-form-item>

        <el-form-item label="价格" prop="price">
          <el-input-number
            v-model="form.price"
            :min="0"
            :precision="2"
            :step="0.1"
            class="price-input"
          />
          <span class="unit">元</span>
        </el-form-item>

        <el-form-item label="校区" prop="campus">
          <el-select v-model="form.campus" placeholder="选择校区" style="width: 100%">
            <el-option label="本部" value="本部" />
            <el-option label="东校区" value="东校区" />
            <el-option label="西校区" value="西校区" />
            <el-option label="南校区" value="南校区" />
          </el-select>
        </el-form-item>

        <el-form-item label="图片" prop="images">
          <el-upload
            :action="uploadUrl"
            list-type="picture-card"
            :on-success="handleUploadSuccess"
            :on-remove="handleRemove"
            :on-error="handleUploadError"
            :before-upload="beforeUpload"
            :file-list="fileList"
            multiple
            :limit="6"
          >
            <el-icon><Plus /></el-icon>
            <template #tip>
              <div class="el-upload__tip">
                支持jpg/png格式，单张不超过2MB，最多6张
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            @click="handlePublish"
            :loading="publishing"
            size="large"
          >
            {{ publishing ? '发布中...' : '发布物品' }}
          </el-button>
          <el-button @click="resetForm" size="large">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

export default {
  name: 'Publish',
  data() {
    return {
      form: {
        title: '',
        description: '',
        category: '',
        tags: '',
        price: 0,
        campus: '',
        images: [],
        userId: null
      },
      fileList: [],
      publishing: false,
      uploadUrl: '/api/item/upload',
      rules: {
        title: [
          { required: true, message: '请输入物品标题', trigger: 'blur' },
          { min: 2, max: 100, message: '标题长度在 2 到 100 个字符', trigger: 'blur' }
        ],
        description: [
          { required: true, message: '请输入物品描述', trigger: 'blur' },
          { min: 10, max: 500, message: '描述长度在 10 到 500 个字符', trigger: 'blur' }
        ],
        category: [
          { required: true, message: '请选择分类', trigger: 'change' }
        ],
        price: [
          { required: true, message: '请输入价格', trigger: 'blur' },
          { type: 'number', min: 0, message: '价格不能小于0', trigger: 'blur' }
        ],
        campus: [
          { required: true, message: '请选择校区', trigger: 'change' }
        ],
        images: [
          { required: true, message: '请至少上传一张图片', trigger: 'change' }
        ]
      }
    }
  },
  mounted() {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (user.id) {
      this.form.userId = user.id
    } else {
      ElMessage.error('请先登录')
      this.$router.push('/login')
    }
  },
  methods: {
    beforeUpload(file) {
      const isImage = file.type.startsWith('image/');
      const isLt2M = file.size / 1024 / 1024 < 2;

      if (!isImage) {
        ElMessage.error('只能上传图片文件')
        return false
      }
      if (!isLt2M) {
        ElMessage.error('图片大小不能超过 2MB')
        return false
      }
      return true
    },

    handleUploadSuccess(response, file) {
      if (response.code === 200) {
        this.form.images.push(response.data)
        ElMessage.success('图片上传成功')
      } else {
        ElMessage.error(response.message || '上传失败')
        this.fileList = this.fileList.filter(item => item.uid !== file.uid)
      }
    },

    handleUploadError(error, file) {
      ElMessage.error('图片上传失败')
      this.fileList = this.fileList.filter(item => item.uid !== file.uid)
    },

    handleRemove(file) {
      const index = this.fileList.findIndex(item => item.uid === file.uid)
      if (index > -1 && this.form.images[index]) {
        this.form.images.splice(index, 1)
      }
    },

    async handlePublish() {
      try {
        await this.$refs.formRef.validate()

        if (this.form.images.length === 0) {
          ElMessage.error('请至少上传一张图片')
          return
        }

        this.publishing = true

        const data = {
          ...this.form,
          images: JSON.stringify(this.form.images)
        }

        await request.post('/item/publish', data)
        ElMessage.warning('等待审核')
        this.$router.push('/')
      } catch (error) {
        console.error('Publish item error:', error)
      } finally {
        this.publishing = false
      }
    },

    resetForm() {
      this.$refs.formRef.resetFields()
      this.form.images = []
      this.fileList = []
    }
  }
}
</script>

<style scoped>
.publish-container {
  width: min(900px, calc(100% - 32px));
  margin: 18px auto 40px;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px 0;
}

.title {
  font-size: 18px;
  font-weight: 800;
}

.sub {
  font-size: 13px;
  color: rgba(17, 24, 39, 0.55);
}

.el-form {
  padding: 6px 0 0;
}

.publish-card :deep(.el-card__body) {
  padding: 18px 18px 8px;
}

.price-input {
  width: 220px;
}

.unit {
  margin-left: 10px;
  color: rgba(17, 24, 39, 0.55);
}

.el-upload__tip {
  font-size: 12px;
  color: rgba(17, 24, 39, 0.55);
  margin-top: 8px;
}

@media (max-width: 768px) {
  .price-input {
    width: 100%;
  }
}
</style>
