import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '@/utils/request'

export const useMessageStore = defineStore('message', () => {
  const totalUnreadCount = ref(0)
  const conversations = ref([])

  // 获取未读消息总数
  async function fetchUnreadCount(userId) {
    try {
      const count = await request.get('/message/unread/count', {
        params: { userId }
      })
      totalUnreadCount.value = count
      return count
    } catch (error) {
      console.error('获取未读消息数失败:', error)
      return 0
    }
  }

  // 获取会话列表
  async function fetchConversations(userId) {
    try {
      const data = await request.get('/message/conversations', {
        params: { userId }
      })
      conversations.value = data
      // 更新总未读数
      totalUnreadCount.value = data.reduce((sum, conv) => sum + conv.unreadCount, 0)
      return data
    } catch (error) {
      console.error('获取会话列表失败:', error)
      return []
    }
  }

  // 标记会话为已读
  async function markConversationAsRead(currentUserId, otherUserId) {
    try {
      await request.put('/message/conversation/read', null, {
        params: {
          currentUserId,
          otherUserId
        }
      })
      
      // 更新本地状态
      const conversation = conversations.value.find(conv => conv.userId === otherUserId)
      if (conversation) {
        totalUnreadCount.value -= conversation.unreadCount
        conversation.unreadCount = 0
      }
      
      return true
    } catch (error) {
      console.error('标记已读失败:', error)
      return false
    }
  }

  // 增加未读消息数
  function incrementUnreadCount(senderId) {
    const conversation = conversations.value.find(conv => conv.userId === senderId)
    if (conversation) {
      conversation.unreadCount += 1
      totalUnreadCount.value += 1
    } else {
      // 如果会话不存在，增加总未读数，会话列表会在下次刷新时更新
      totalUnreadCount.value += 1
    }
  }

  // 重置状态
  function reset() {
    totalUnreadCount.value = 0
    conversations.value = []
  }

  return {
    totalUnreadCount,
    conversations,
    fetchUnreadCount,
    fetchConversations,
    markConversationAsRead,
    incrementUnreadCount,
    reset
  }
})