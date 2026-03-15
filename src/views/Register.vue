<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <div class="card-header">
          <div class="title">创建账号</div>
          <div class="sub">加入校园置换，发现更多好物</div>
        </div>
      </template>
      <el-form :model="form" label-width="70px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" placeholder="请输入密码" type="password" show-password />
        </el-form-item>
        <el-form-item label="学号">
          <el-input v-model="form.studentId" placeholder="请输入学号" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="btn" @click="handleRegister">注册</el-button>
          <el-button class="btn" @click="$router.push('/login')">返回登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const router = useRouter()

const form = ref({
  username: '',
  password: '',
  studentId: ''
})

const handleRegister = async () => {
  try {
    await request.post('/user/register', form.value)
    ElMessage.success('注册成功')
    router.push('/login')
  } catch (e) {
    // Error handled in interceptor
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: radial-gradient(1200px 700px at 20% 0%, rgba(64, 158, 255, 0.25), transparent 55%),
    radial-gradient(900px 700px at 90% 10%, rgba(99, 102, 241, 0.22), transparent 55%),
    #f6f7fb;
}

.register-card {
  width: min(420px, calc(100% - 32px));
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 18px 60px rgba(17, 24, 39, 0.12);
  border: 1px solid rgba(17, 24, 39, 0.08);
}

.card-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px 0;
}

.title {
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.2px;
}

.sub {
  font-size: 13px;
  color: rgba(17, 24, 39, 0.55);
}

.btn {
  min-width: 90px;
}
</style>
