<template>
  <div class="common-layout">
    <el-container>
      <el-header class="header">
        <div class="header-inner">
          <div class="left">
            <div class="logo" @click="$router.push('/')">
              <span class="logo-text">校园置换</span>
              <span class="logo-sub">闲置好物 · 就近交易</span>
            </div>
            <div class="nav">
              <router-link to="/">首页</router-link>
              <router-link to="/publish">发布</router-link>
              <router-link to="/community">社区</router-link>
              <router-link to="/ranking">积分榜</router-link>
              <router-link to="/chat" v-if="userStore.user" class="chat-link">
                聊天
                <el-badge
                  :value="messageStore.totalUnreadCount"
                  :hidden="messageStore.totalUnreadCount === 0"
                  class="chat-badge"
                />
              </router-link>
         
            </div>
          </div>

          <div class="user-info">
            <template v-if="userStore.user">
              <el-dropdown>
                <span class="user-trigger">
                  <el-avatar :size="28" :src="userStore.user.avatar" />
                  <span class="username">{{ userStore.user.username }}</span>
                  <el-icon class="el-icon--right"><arrow-down /></el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="$router.push('/user')">个人中心</el-dropdown-item>
                    <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
            <template v-else>
              <router-link class="nav-btn" to="/login">登录</router-link>
              <router-link class="nav-btn primary" to="/register">注册</router-link>
            </template>
          </div>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { useUserStore } from '@/store/user'
import { useMessageStore } from '@/store/message'
import { useRouter } from 'vue-router'
import { computed, onMounted, onUnmounted, watch } from 'vue'

const userStore = useUserStore()
const messageStore = useMessageStore()
const router = useRouter()

const isAdmin = computed(() => {
  return localStorage.getItem('admin') !== null
})

// 监听用户登录状态，获取未读消息数
watch(() => userStore.user, (newUser) => {
  if (newUser && newUser.id) {
    messageStore.fetchUnreadCount(newUser.id)
  } else {
    messageStore.reset()
  }
}, { immediate: true })

// 定期刷新未读消息数（每30秒）
let refreshInterval = null
watch(() => userStore.user, (newUser) => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }

  if (newUser && newUser.id) {
    refreshInterval = setInterval(() => {
      messageStore.fetchUnreadCount(newUser.id)
    }, 30000)
  }
}, { immediate: true })

onMounted(() => {
  if (userStore.user && userStore.user.id) {
    messageStore.fetchUnreadCount(userStore.user.id)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})

const handleLogout = () => {
  messageStore.reset()
  userStore.logout()
  localStorage.removeItem('admin')
  router.push('/login')
}
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  padding: 0;
  height: 64px;
  background: rgba(255, 255, 255, 0.78);
  border-bottom: 1px solid rgba(17, 24, 39, 0.08);
  backdrop-filter: blur(12px);
}

.header-inner {
  height: 100%;
  width: min(1200px, calc(100% - 32px));
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.left {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.logo {
  display: flex;
  flex-direction: column;
  cursor: pointer;
  user-select: none;
  min-width: 0;
}

.logo-text {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #409eff, #6366f1);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.logo-sub {
  font-size: 12px;
  color: rgba(17, 24, 39, 0.55);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.nav a {
  font-size: 14px;
  padding: 8px 12px;
  border-radius: 10px;
  color: rgba(17, 24, 39, 0.75);
  transition: background-color 0.2s ease, color 0.2s ease;
  position: relative;
}

.nav a.chat-link {
  display: flex;
  align-items: center;
  gap: 4px;
}

.chat-badge {
  position: relative;
  top: -2px;
}

.nav a:hover, .nav a.router-link-active {
  color: #111827;
  background: rgba(64, 158, 255, 0.12);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(17, 24, 39, 0.08);
  cursor: pointer;
}

.username {
  font-size: 14px;
  font-weight: 600;
  color: rgba(17, 24, 39, 0.85);
}

.nav-btn {
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid rgba(17, 24, 39, 0.08);
  background: rgba(255, 255, 255, 0.7);
  color: rgba(17, 24, 39, 0.85);
  transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.2s ease;
}

.nav-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(17, 24, 39, 0.08);
}

.nav-btn.primary {
  background: rgba(64, 158, 255, 0.12);
  border-color: rgba(64, 158, 255, 0.25);
}

.main-content {
  width: min(1200px, calc(100% - 32px));
  margin: 20px auto 40px;
  min-height: calc(100vh - 64px - 60px);
  padding: 0;
}
</style>
