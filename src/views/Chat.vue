<template>
  <div class="chat-container">
    <el-row :gutter="20" style="height: 100%">
      <!-- 会话列表 -->
      <el-col :span="6" style="height: 100%">
        <el-card class="conversation-list-card" :body-style="{ padding: '0px', height: '100%' }">
          <div class="conversation-header">
            <span>会话列表</span>
            <el-badge :value="totalUnreadCount" :hidden="totalUnreadCount === 0" class="unread-badge">
              <el-icon><ChatDotRound /></el-icon>
            </el-badge>
          </div>
          
          <div class="conversation-list" v-loading="conversationsLoading">
            <div 
              v-for="conversation in conversations" 
              :key="conversation.userId"
              :class="['conversation-item', { active: currentTargetId === conversation.userId }]"
              @click="selectConversation(conversation)"
            >
              <div class="conversation-avatar">
                <el-avatar 
                  :size="40" 
                  :src="conversation.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" 
                />
                <el-badge 
                  :value="conversation.unreadCount" 
                  :hidden="conversation.unreadCount === 0"
                  class="conversation-unread"
                />
              </div>
              
              <div class="conversation-info">
                <div class="conversation-name">{{ conversation.username }}</div>
                <div class="conversation-last-message">
                  {{ conversation.lastMessage || '暂无消息' }}
                </div>
                <div class="conversation-time">
                  {{ formatTime(conversation.lastTime) }}
                </div>
              </div>
            </div>
            
            <div v-if="conversations.length === 0 && !conversationsLoading" class="no-conversations">
              暂无会话
            </div>
          </div>
        </el-card>
      </el-col>
      
      <!-- 聊天窗口 -->
      <el-col :span="18" style="height: 100%">
        <el-card class="chat-window-card" :body-style="{ height: '100%', display: 'flex', flexDirection: 'column', padding: 0 }">
          <div v-if="currentTargetId" class="chat-header">
            <div class="chat-user-info">
              <el-avatar 
                :size="32" 
                :src="currentTarget?.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" 
              />
              <span class="chat-username">{{ currentTarget?.username || `用户${currentTargetId}` }}</span>
              <el-tag 
                :type="isUserOnline(currentTargetId) ? 'success' : 'info'" 
                size="small"
              >
                {{ isUserOnline(currentTargetId) ? '在线' : '离线' }}
              </el-tag>
            </div>
          </div>
          
          <div v-if="currentTargetId" class="messages-container" ref="messagesContainer">
            <div 
              v-for="message in messages" 
              :key="message.id"
              :class="['message-item', message.senderId === currentUserId ? 'mine' : 'other']"
            >
              <div class="message-avatar">
                <el-avatar 
                  :size="32" 
                  :src="message.senderId === currentUserId ? currentUserAvatar : currentTarget?.avatar" 
                />
              </div>
              <div class="message-bubble">
                <div class="message-content">{{ message.content }}</div>
                <div class="message-time">{{ formatTime(message.sendTime) }}</div>
              </div>
            </div>
            
            <div v-if="messages.length === 0" class="no-messages">
              开始聊天吧！
            </div>
          </div>
          
          <div v-if="currentTargetId" class="input-area">
            <div class="input-wrapper">
              <el-input
                v-model="inputMessage"
                type="textarea"
                :rows="2"
                placeholder="输入消息..."
                @keydown.enter.exact="sendMessage"
                @keydown.enter.shift.exact.prevent="inputMessage += '\n'"
                resize="none"
              />
              <div class="input-actions">
                <el-button 
                  type="primary" 
                  @click="sendMessage"
                  :disabled="!inputMessage.trim()"
                  size="small"
                >
                  发送 (Enter)
                </el-button>
              </div>
            </div>
          </div>
          
          <div v-else class="no-chat-selected">
            <el-empty description="请选择一个会话开始聊天" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import request from '@/utils/request'
import { useMessageStore } from '@/store/message'

export default {
  name: 'Chat',
  setup() {
    const messageStore = useMessageStore()
    return { messageStore }
  },
  data() {
    return {
      conversations: [],
      conversationsLoading: false,
      messages: [],
      inputMessage: '',
      currentTargetId: null,
      currentTarget: null,
      currentUserId: null,
      currentUserAvatar: '',
      totalUnreadCount: 0,
      socket: null,
      onlineUsers: new Set(),
      reconnectTimer: null,
      reconnectAttempts: 0,
      maxReconnectAttempts: 5
    }
  },
  mounted() {
    this.initUser();
    this.loadConversations();
    this.initWebSocket();
    
    // 从路由参数获取目标用户ID
    const targetId = this.$route.query.targetId;
    if (targetId) {
      this.currentTargetId = parseInt(targetId);
      this.loadChatHistory();
    }
  },
  beforeUnmount() {
    this.closeWebSocket();
  },
  methods: {
    initUser() {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.id) {
        this.currentUserId = user.id;
        this.currentUserAvatar = user.avatar;
      } else {
        this.$message.error('请先登录');
        this.$router.push('/login');
      }
    },

    async loadConversations() {
      this.conversationsLoading = true;
      try {
        const conversations = await this.messageStore.fetchConversations(this.currentUserId);
        this.conversations = conversations;
        this.totalUnreadCount = this.messageStore.totalUnreadCount;
      } catch (error) {
        console.error('Load conversations error:', error);
      } finally {
        this.conversationsLoading = false;
      }
    },

    async loadChatHistory() {
      if (!this.currentTargetId) return;
      
      try {
        const response = await request.get('/message/history', {
          params: {
            userId: this.currentTargetId,
            page: 1,
            size: 50
          }
        });
        
        this.messages = response.records.reverse(); // 最新消息在底部
        this.$nextTick(() => {
          this.scrollToBottom();
        });
      } catch (error) {
        console.error('Load chat history error:', error);
      }
    },

    async selectConversation(conversation) {
      this.currentTargetId = conversation.userId;
      this.currentTarget = conversation;
      this.messages = [];
      this.loadChatHistory();
      
      // 如果有未读消息，标记为已读
      if (conversation.unreadCount > 0) {
        await this.messageStore.markConversationAsRead(this.currentUserId, conversation.userId);
        
        // 更新本地状态
        conversation.unreadCount = 0;
        this.totalUnreadCount = this.messageStore.totalUnreadCount;
      }
    },

    async markMessagesAsRead(senderId) {
      try {
        // 使用批量标记已读API
        await request.put('/message/conversation/read', null, {
          params: {
            currentUserId: this.currentUserId,
            otherUserId: senderId
          }
        });
        
        // 更新本地消息状态
        this.messages.forEach(message => {
          if (message.senderId === senderId && message.isRead === 0) {
            message.isRead = 1;
          }
        });
        
        console.log('Messages marked as read for user:', senderId);
      } catch (error) {
        console.error('Mark messages as read error:', error);
      }
    },

    initWebSocket() {
      if (this.socket) return;
      
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/${this.currentUserId}`;
      
      this.socket = new WebSocket(wsUrl);
      
      this.socket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        if (this.reconnectTimer) {
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
      };
      
      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleWebSocketMessage(data);
        } catch (error) {
          console.error('Parse WebSocket message error:', error);
        }
      };
      
      this.socket.onclose = () => {
        console.log('WebSocket disconnected');
        this.socket = null;
        this.attemptReconnect();
      };
      
      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    },

    handleWebSocketMessage(data) {
      if (data.type === 'ack') {
        // 消息发送确认
        console.log('Message sent successfully:', data.messageId);
      } else if (data.type === 'error') {
        this.$message.error(data.message);
      } else if (data.type === 'userStatus') {
        // 用户状态变化
        if (data.status === 'online') {
          this.onlineUsers.add(data.userId);
        } else {
          this.onlineUsers.delete(data.userId);
        }
      } else if (data.senderId && data.content) {
        // 普通聊天消息
        if (data.senderId === this.currentTargetId) {
          // 当前聊天对象的消息，直接添加到消息列表
          this.messages.push(data);
          this.$nextTick(() => {
            this.scrollToBottom();
          });
          
          // 立即标记为已读（因为用户正在查看这个会话）
          this.messageStore.markConversationAsRead(this.currentUserId, data.senderId);
        } else {
          // 其他用户的消息，更新会话列表并增加未读数
          this.updateConversationWithNewMessage(data);
        }
      }
    },

    updateConversationWithNewMessage(message) {
      const conversation = this.conversations.find(conv => conv.userId === message.senderId);
      if (conversation) {
        conversation.lastMessage = message.content;
        conversation.lastTime = message.sendTime;
        
        // 增加未读数（因为这不是当前聊天对象的消息）
        conversation.unreadCount += 1;
        this.messageStore.incrementUnreadCount(message.senderId);
        this.totalUnreadCount = this.messageStore.totalUnreadCount;
        
        // 将该会话移到顶部
        const index = this.conversations.indexOf(conversation);
        this.conversations.splice(index, 1);
        this.conversations.unshift(conversation);
      } else {
        // 新会话，重新加载会话列表
        this.loadConversations();
      }
    },

    updateTotalUnreadCount() {
      this.totalUnreadCount = this.conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
    },

    attemptReconnect() {
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        this.$message.error('连接已断开，请刷新页面重试');
        return;
      }
      
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      
      this.reconnectTimer = setTimeout(() => {
        console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.initWebSocket();
      }, delay);
    },

    closeWebSocket() {
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
      
      if (this.socket) {
        this.socket.close();
        this.socket = null;
      }
    },

    async sendMessage() {
      if (!this.inputMessage.trim() || !this.currentTargetId || !this.socket) {
        return;
      }
      
      const message = {
        receiverId: this.currentTargetId,
        content: this.inputMessage.trim()
      };
      
      try {
        this.socket.send(JSON.stringify(message));
        
        // 添加到本地消息列表
        const localMessage = {
          ...message,
          senderId: this.currentUserId,
          sendTime: new Date().toISOString(),
          id: Date.now() // 临时ID
        };
        
        this.messages.push(localMessage);
        this.inputMessage = '';
        
        this.$nextTick(() => {
          this.scrollToBottom();
        });
        
        // 更新会话列表
        this.updateConversationWithSentMessage(localMessage);
        
      } catch (error) {
        console.error('Send message error:', error);
        this.$message.error('发送失败，请重试');
      }
    },

    updateConversationWithSentMessage(message) {
      let conversation = this.conversations.find(conv => conv.userId === this.currentTargetId);
      
      if (!conversation) {
        // 创建新会话
        conversation = {
          userId: this.currentTargetId,
          username: this.currentTarget?.username || `用户${this.currentTargetId}`,
          avatar: this.currentTarget?.avatar,
          lastMessage: message.content,
          lastTime: message.sendTime,
          unreadCount: 0
        };
        this.conversations.unshift(conversation);
      } else {
        // 更新现有会话
        conversation.lastMessage = message.content;
        conversation.lastTime = message.sendTime;
        
        // 移到顶部
        const index = this.conversations.indexOf(conversation);
        this.conversations.splice(index, 1);
        this.conversations.unshift(conversation);
      }
    },

    scrollToBottom() {
      const container = this.$refs.messagesContainer;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    },

    isUserOnline(userId) {
      return this.onlineUsers.has(userId);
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
  }
}
</script>

<style scoped>
.chat-container {
  height: calc(100vh - 64px - 60px);
  padding: 0;
}

.conversation-list-card, .chat-window-card {
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(17, 24, 39, 0.08);
  box-shadow: 0 16px 40px rgba(17, 24, 39, 0.08);
}

.conversation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.78);
  border-bottom: 1px solid rgba(17, 24, 39, 0.08);
  font-weight: 800;
}

.conversation-list {
  height: calc(100% - 60px);
  overflow-y: auto;
}

.conversation-item {
  display: flex;
  align-items: center;
  padding: 12px 14px;
  cursor: pointer;
  border-bottom: 1px solid rgba(17, 24, 39, 0.06);
  transition: background-color 0.2s ease;
}

.conversation-item:hover {
  background-color: rgba(17, 24, 39, 0.03);
}

.conversation-item.active {
  background-color: rgba(64, 158, 255, 0.12);
}

.conversation-avatar {
  position: relative;
  margin-right: 12px;
}

.conversation-unread {
  position: absolute;
  top: -5px;
  right: -5px;
}

.conversation-info {
  flex: 1;
  min-width: 0;
}

.conversation-name {
  font-weight: 600;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-last-message {
  font-size: 12px;
  color: rgba(17, 24, 39, 0.55);
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-time {
  font-size: 11px;
  color: rgba(17, 24, 39, 0.4);
}

.no-conversations {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.chat-header {
  padding: 14px 16px;
  border-bottom: 1px solid rgba(17, 24, 39, 0.08);
  background: rgba(255, 255, 255, 0.78);
}

.chat-user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chat-username {
  font-weight: 800;
  color: rgba(17, 24, 39, 0.9);
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 18px;
  background: radial-gradient(900px 600px at 10% 0%, rgba(64, 158, 255, 0.14), transparent 60%),
    rgba(17, 24, 39, 0.03);
}

.message-item {
  display: flex;
  margin-bottom: 20px;
  align-items: flex-start;
}

.message-item.mine {
  flex-direction: row-reverse;
}

.message-avatar {
  margin: 0 10px;
}

.message-bubble {
  max-width: 60%;
  min-width: 100px;
}

.message-content {
  padding: 12px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(17, 24, 39, 0.08);
  box-shadow: 0 14px 30px rgba(17, 24, 39, 0.06);
  word-wrap: break-word;
  white-space: pre-wrap;
}

.mine .message-content {
  background: rgba(64, 158, 255, 0.16);
  border-color: rgba(64, 158, 255, 0.25);
  color: rgba(17, 24, 39, 0.9);
}

.message-time {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  text-align: center;
}

.no-messages {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.input-area {
  padding: 14px 16px;
  border-top: 1px solid rgba(17, 24, 39, 0.08);
  background: rgba(255, 255, 255, 0.78);
}

.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.input-actions {
  display: flex;
  justify-content: flex-end;
}

.no-chat-selected {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

@media (max-width: 768px) {
  .chat-container {
    height: calc(100vh - 64px - 60px);
  }
  
  .message-bubble {
    max-width: 80%;
  }
}
</style>
