import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../views/Layout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Layout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('../views/Home.vue')
        },
        {
          path: 'item/:id',
          name: 'item-detail',
          component: () => import('../views/ItemDetail.vue')
        },
        {
          path: 'publish',
          name: 'publish',
          component: () => import('../views/Publish.vue')
        },
        {
          path: 'user',
          name: 'user-center',
          component: () => import('../views/UserCenter.vue')
        },
        {
          path: 'chat',
          name: 'chat',
          component: () => import('../views/Chat.vue')
        },
        {
          path: 'community',
          name: 'community',
          component: () => import('../views/Community.vue')
        },
        {
          path: 'ranking',
          name: 'ranking',
          component: () => import('../views/Ranking.vue')
        }
      ]
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue')
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/Register.vue')
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('../views/AdminLogin.vue')
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/Admin.vue')
    }
  ]
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const user = localStorage.getItem('user')
  const admin = localStorage.getItem('admin')
  if (to.name === 'admin' && !admin) {
    next({ name: 'admin-login' })
    return
  }
  if (to.name !== 'login' && to.name !== 'register' && !user && to.name !== 'home' && to.name !== 'item-detail') {
    // next({ name: 'login' }) 
    // Allow guest to view home and details, but enforce login for others?
    // Actually let's just allow home and detail.
    if (to.name === 'publish' || to.name === 'user-center' || to.name === 'chat' || to.name === 'community') {
        next({ name: 'login' })
    } else {
        next()
    }
  } else {
    next()
  }
})

export default router
