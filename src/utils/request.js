import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: '/api',
  timeout: 5000
})

// Request interceptor
request.interceptors.request.use(config => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  // If we had a token, we would add it here. For now, we might not have a token implementation in backend, 
  // but let's assume session or just basic user info usage.
  // Ideally, backend should use JWT. But for simplicity, we just proceed.
  return config
}, error => {
  return Promise.reject(error)
})

// Response interceptor
request.interceptors.response.use(response => {
  const res = response.data
  if (res.code === 200) {
    return res.data
  } else {
    ElMessage.error(res.message || '错误')
    return Promise.reject(new Error(res.message || '错误'))
  }
}, error => {
  ElMessage.error(error.message || '网络错误')
  return Promise.reject(error)
})

export default request
