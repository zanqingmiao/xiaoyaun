<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <div class="logo">
          <el-icon><Monitor /></el-icon>
          <span>校园置换 · 管理后台</span>
        </div>
        <p class="subtitle">请登录您的管理员账号以继续</p>
      </div>

      <el-form 
        :model="form" 
        :rules="rules" 
        ref="loginFormRef"
        label-position="top"
        class="login-form"
      >
        <el-form-item label="管理员账号" prop="username">
          <el-input 
            v-model="form.username" 
            placeholder="请输入账号"
            prefix-icon="User"
            size="large"
          />
        </el-form-item>
        
        <el-form-item label="登录密码" prop="password">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
            size="large"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <div class="form-actions">
          <el-button 
            type="primary" 
            @click="handleLogin" 
            :loading="loading"
            class="submit-btn"
            size="large"
          >
            立即登录
          </el-button>
          <el-button 
            @click="$router.push('/')" 
            variant="text"
            class="back-btn"
          >
            返回前台首页
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'
import { User, Lock, Monitor } from '@element-plus/icons-vue'

const router = useRouter()
const loginFormRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入登录密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await request.post('/admin/login', form)
        localStorage.setItem('admin', JSON.stringify(res))
        ElMessage.success('欢迎回来，管理员')
        router.push('/admin')
      } catch (e) {
        // 错误已由拦截器处理
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  padding: 20px;
}

.login-box {
  width: 100%;
  max-width: 440px;
  background: #ffffff;
  padding: 40px;
  border-radius: var(--radius-lg);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 26px;
  font-weight: 700;
  color: #1e3c72;
  margin-bottom: 12px;
}

.logo .el-icon {
  font-size: 32px;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 15px;
}

.login-form :deep(.el-form-item__label) {
  font-weight: 600;
  padding-bottom: 8px;
}

.form-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 32px;
}

.submit-btn {
  width: 100%;
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  border-radius: var(--radius-md);
  background: #1e3c72;
  border: none;
}

.submit-btn:hover {
  background: #2a5298;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(30, 60, 114, 0.3);
}

.back-btn {
  color: var(--text-secondary);
}

.back-btn:hover {
  color: #1e3c72;
}

@media (max-width: 480px) {
  .login-box {
    padding: 30px 20px;
  }
}
</style>

