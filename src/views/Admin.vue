<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="admin-sidebar">
      <div class="sidebar-logo">
        <el-icon><Monitor /></el-icon>
        <span>管理后台</span>
      </div>

      <nav class="sidebar-nav">
        <div
          v-for="item in menuItems"
          :key="item.id"
          :class="['nav-item', { active: activeTab === item.id }]"
          @click="activeTab = item.id"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="nav-item logout" @click="logout">
          <el-icon><SwitchButton /></el-icon>
          <span>退出登录</span>
        </div>
      </div>
    </aside>

    <!-- 主体内容 -->
    <main class="admin-main">
      <header class="admin-header">
        <div class="breadcrumb">
          <span class="parent">后台管理</span>
          <span class="separator">/</span>
          <span class="current">{{ currentMenuLabel }}</span>
        </div>

        <div class="header-actions">
          <el-button @click="goHome" plain size="default">
            <el-icon><HomeFilled /></el-icon>
            返回前台
          </el-button>
          <div class="admin-profile">
            <el-avatar :size="32" icon="UserFilled" />
            <span class="admin-name">管理员</span>
          </div>
        </div>
      </header>

      <div class="admin-content">
        <!-- 数据概览 -->
        <div v-if="activeTab === 'stats'" class="dashboard-section">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon user"><el-icon><User /></el-icon></div>
              <div class="stat-info">
                <div class="stat-label">总用户数</div>
                <div class="stat-value">{{ stats.userCount }}</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon item"><el-icon><Goods /></el-icon></div>
              <div class="stat-info">
                <div class="stat-label">在线物品</div>
                <div class="stat-value">{{ stats.itemCount }}</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon order"><el-icon><Document /></el-icon></div>
              <div class="stat-info">
                <div class="stat-label">累计订单</div>
                <div class="stat-value">{{ stats.orderCount }}</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon report"><el-icon><Warning /></el-icon></div>
              <div class="stat-info">
                <div class="stat-label">待办举报</div>
                <div class="stat-value">{{ stats.reportCount }}</div>
              </div>
            </div>
          </div>

          <div class="charts-row">
            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>积分排行榜 (Top 10)</span>
                </div>
              </template>
              <el-table :data="stats.topPoints || []" stripe>
                <el-table-column type="index" label="排名" width="60" align="center" />
                <el-table-column prop="username" label="用户名" />
                <el-table-column prop="points" label="积分" width="100" align="right">
                  <template #default="scope">
                    <span class="points-badge">{{ scope.row.points }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>

            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>最近动态</span>
                </div>
              </template>
              <el-timeline>
                <el-timeline-item
                  v-for="order in stats.latestOrders"
                  :key="order.id"
                  :timestamp="formatTime(order.createTime, null, order.createTime)"
                  :type="order.status === 1 ? 'success' : 'primary'"
                >
                  新订单 #{{ order.id }} - 状态: {{ order.status === 0 ? '待处理' : (order.status === 1 ? '已完成' : '已取消') }}
                </el-timeline-item>
              </el-timeline>
            </el-card>
          </div>
        </div>

        <!-- 统计分析 -->
        <div v-if="activeTab === 'analytics'" class="analytics-section">
          <AnalyticsDashboard />
        </div>

        <!-- 审核管理 -->
        <div v-if="activeTab === 'audit'" class="audit-section">
          <el-tabs v-model="auditActiveTab" type="card">
            <el-tab-pane label="商品审核" name="items">
              <ItemAuditList />
            </el-tab-pane>
            <el-tab-pane label="帖子审核" name="posts">
              <PostAuditList />
            </el-tab-pane>
          </el-tabs>
        </div>

        <!-- 用户管理 -->
        <div v-if="activeTab === 'users'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-input
                v-model="userKeyword"
                placeholder="搜索用户名/学号"
                prefix-icon="Search"
                style="width: 260px"
                @keyup.enter="fetchUsers"
                clearable
              />
              <el-select v-model="userStatus" placeholder="账户状态" clearable style="width: 140px">
                <el-option label="正常" :value="1" />
                <el-option label="已禁用" :value="0" />
              </el-select>
              <el-button type="primary" @click="fetchUsers">立即筛选</el-button>
              <el-button type="success" @click="openAddUserDialog">新增用户</el-button>
            </div>

            <el-table :data="users" v-loading="loading" border stripe>
              <el-table-column prop="id" label="UID" width="80" align="center" />
              <el-table-column label="头像" width="70" align="center">
                <template #default="scope">
                  <el-avatar :size="32" :src="scope.row.avatar" icon="UserFilled" />
                </template>
              </el-table-column>
              <el-table-column prop="username" label="用户名" min-width="120" />
              <el-table-column prop="studentId" label="学号" width="140" />
              <el-table-column prop="createTime" label="注册时间" width="180" :formatter="formatTime" />
              <el-table-column prop="creditScore" label="信用分" width="100" align="center">
                <template #default="scope">
                  <span :class="['score', scope.row.creditScore < 80 ? 'low' : 'high']">
                    {{ scope.row.creditScore }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100" align="center">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" effect="dark" size="small">
                    {{ scope.row.status === 1 ? '正常' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" align="center" fixed="right">
                <template #default="scope">
                  <el-button
                    size="small"
                    type="primary"
                    @click="editUser(scope.row)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    v-if="scope.row.status === 1"
                    size="small"
                    type="danger"
                    plain
                    @click="setUserStatus(scope.row.id, 0)"
                  >
                    禁用
                  </el-button>
                  <el-button
                    v-else
                    size="small"
                    type="success"
                    plain
                    @click="setUserStatus(scope.row.id, 1)"
                  >
                    启用
                  </el-button>
                  <el-button
                    size="small"
                    type="danger"
                    @click="deleteUser(scope.row.id)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pager">
              <el-pagination
                background
                layout="total, prev, pager, next"
                :total="userTotal"
                :page-size="userSize"
                @current-change="handleUserPage"
              />
            </div>
          </el-card>
        </div>

        <!-- 物品管理 -->
        <div v-if="activeTab === 'items'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-input
                v-model="itemKeyword"
                placeholder="搜索标题/描述"
                prefix-icon="Search"
                style="width: 260px"
                @keyup.enter="fetchItems"
                clearable
              />
              <el-select v-model="itemStatus" placeholder="物品状态" clearable style="width: 140px">
                <el-option label="上架中" :value="1" />
                <el-option label="已下架" :value="0" />
                <el-option label="已售出" :value="2" />
                <el-option label="已置换" :value="3" />
              </el-select>
              <el-button type="primary" @click="fetchItems">搜索</el-button>
              <el-button type="success" @click="openAddItemDialog">新增物品</el-button>
            </div>

            <el-table :data="items" v-loading="loading" border stripe>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column label="预览图" width="100" align="center">
                <template #default="scope">
                  <el-image
                    v-if="scope.row.images"
                    style="width: 50px; height: 50px; border-radius: 4px"
                    :src="getPrimaryImage(scope.row.images)"
                    :preview-src-list="[getPrimaryImage(scope.row.images)]"
                    fit="cover"
                    preview-teleported
                  />
                  <span v-else class="text-secondary" style="font-size: 12px">暂无图片</span>
                </template>
              </el-table-column>
              <el-table-column prop="title" label="物品名称" min-width="200" show-overflow-tooltip />
              <el-table-column prop="category" label="分类" width="120" align="center" />
              <el-table-column prop="price" label="价格" width="100" align="right">
                <template #default="scope">
                  <span class="price">¥{{ scope.row.price }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100" align="center">
                <template #default="scope">
                  <el-tag :type="statusTagType(scope.row.status)" size="small">
                    {{ statusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="发布时间" width="180" :formatter="formatTime" />
              <el-table-column label="操作" width="300" align="center" fixed="right">
                <template #default="scope">
                  <el-button
                    size="small"
                    type="primary"
                    @click="editItem(scope.row)"
                  >编辑</el-button>
                  <el-button
                    size="small"
                    type="success"
                    plain
                    @click="setItemStatus(scope.row.id, 1)"
                    :disabled="scope.row.status === 1"
                  >上架</el-button>
                  <el-button
                    size="small"
                    type="danger"
                    plain
                    @click="setItemStatus(scope.row.id, 0)"
                    :disabled="scope.row.status === 0"
                  >下架</el-button>
                  <el-button
                    size="small"
                    type="danger"
                    @click="deleteItem(scope.row.id)"
                  >删除</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pager">
              <el-pagination
                background
                layout="total, prev, pager, next"
                :total="itemTotal"
                :page-size="itemSize"
                @current-change="handleItemPage"
              />
            </div>
          </el-card>
        </div>

        <!-- 举报处理 -->
        <div v-if="activeTab === 'reports'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-select v-model="reportStatus" placeholder="处理状态" clearable style="width: 160px">
                <el-option label="待处理" :value="0" />
                <el-option label="已处理" :value="1" />
              </el-select>
              <el-button type="primary" @click="fetchReports">刷新列表</el-button>
            </div>

            <el-table :data="reports" border>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column label="举报对象" width="120" align="center">
                <template #default="scope">
                  <el-tag :type="reportTypeTag(scope.row.targetType)" effect="light">
                    {{ reportTypeText(scope.row.targetType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="reason" label="违规原因" min-width="200" />
              <el-table-column prop="status" label="当前状态" width="100" align="center">
                <template #default="scope">
                  <span :class="['status-dot', scope.row.status === 0 ? 'warning' : 'success']">
                    {{ scope.row.status === 0 ? '待办' : '已结案' }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="审核处理" width="200" align="center">
                <template #default="scope">
                  <template v-if="scope.row.status === 0">
                    <el-button size="small" type="success" @click="processReport(scope.row.id, '通过')">通过</el-button>
                    <el-button size="small" type="danger" @click="processReport(scope.row.id, '驳回')">驳回</el-button>
                  </template>
                  <span v-else class="processed-result">{{ scope.row.result }}</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>

        <!-- 订单管理 -->
        <div v-if="activeTab === 'orders'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-select v-model="orderStatus" placeholder="订单状态" clearable style="width: 140px">
                <el-option label="待处理" :value="0" />
                <el-option label="已完成" :value="1" />
                <el-option label="已取消" :value="2" />
              </el-select>
              <el-button type="primary" @click="fetchOrders">刷新</el-button>
            </div>

            <el-table :data="orders" v-loading="loading" border stripe>
              <el-table-column prop="id" label="订单ID" width="100" align="center" />
              <el-table-column prop="itemTitle" label="物品名称" min-width="200" />
              <el-table-column prop="buyerName" label="买家" width="120" />
              <el-table-column prop="sellerName" label="卖家" width="120" />
              <el-table-column prop="status" label="状态" width="100" align="center">
                <template #default="scope">
                  <el-tag :type="orderStatusType(scope.row.status)" size="small">
                    {{ orderStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="创建时间" width="180" :formatter="formatTime" />
              <el-table-column label="操作" width="180" align="center" fixed="right">
                <template #default="scope">
                  <el-button 
                    size="small" 
                    type="success" 
                    link
                    @click="setOrderStatus(scope.row.id, 1)"
                    :disabled="scope.row.status === 1"
                  >完成</el-button>
                  <el-divider direction="vertical" />
                  <el-button 
                    size="small" 
                    type="danger" 
                    link
                    @click="setOrderStatus(scope.row.id, 2)"
                    :disabled="scope.row.status === 2"
                  >取消</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pager">
              <el-pagination
                background
                layout="total, prev, pager, next"
                :total="orderTotal"
                :page-size="orderSize"
                @current-change="handleOrderPage"
              />
            </div>
          </el-card>
        </div>

        <!-- 评论管理 -->
        <div v-if="activeTab === 'comments'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-input
                v-model="commentKeyword"
                placeholder="搜索评论内容"
                prefix-icon="Search"
                style="width: 260px"
                @keyup.enter="fetchComments"
                clearable
              />
              <el-button type="primary" @click="fetchComments">搜索</el-button>
            </div>

            <el-table :data="comments" v-loading="loading" border stripe>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column prop="content" label="评论内容" min-width="300" show-overflow-tooltip />
              <el-table-column prop="username" label="用户" width="120" />
              <el-table-column prop="postTitle" label="所属帖子" width="200" show-overflow-tooltip />
              <el-table-column prop="createTime" label="发布时间" width="180" :formatter="formatTime" />
              <el-table-column label="操作" width="100" align="center">
                <template #default="scope">
                  <el-button size="small" type="danger" @click="deleteComment(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pager">
              <el-pagination
                background
                layout="total, prev, pager, next"
                :total="commentTotal"
                :page-size="commentSize"
                @current-change="handleCommentPage"
              />
            </div>
          </el-card>
        </div>

        <!-- 社区管理 -->
        <div v-if="activeTab === 'posts'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-input
                v-model="postKeyword"
                placeholder="搜索帖子标题/内容"
                prefix-icon="Search"
                style="width: 260px"
                @keyup.enter="fetchPosts"
                clearable
              />
              <el-button type="primary" @click="fetchPosts">搜索</el-button>
              <el-button type="success" @click="openAddPostDialog">新增帖子</el-button>
            </div>

            <el-table :data="posts" v-loading="loading" border stripe>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column label="动态图片" width="100" align="center">
                <template #default="scope">
                  <el-image
                    v-if="scope.row.images"
                    style="width: 50px; height: 50px; border-radius: 4px"
                    :src="getPrimaryImage(scope.row.images)"
                    :preview-src-list="[getPrimaryImage(scope.row.images)]"
                    fit="cover"
                    preview-teleported
                  />
                  <span v-else class="text-secondary" style="font-size: 12px">无图</span>
                </template>
              </el-table-column>
              <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
              <el-table-column prop="username" label="作者" width="120" />
              <el-table-column prop="likes" label="点赞数" width="100" align="center" />
              <el-table-column prop="commentCount" label="评论数" width="100" align="center" />
              <el-table-column prop="createTime" label="发布时间" width="180" :formatter="formatTime" />
              <el-table-column label="操作" width="160" align="center" fixed="right">
                <template #default="scope">
                  <el-button size="small" type="primary" @click="editPost(scope.row)">编辑</el-button>
                  <el-button size="small" type="danger" @click="deletePost(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pager">
              <el-pagination
                background
                layout="total, prev, pager, next"
                :total="postTotal"
                :page-size="postSize"
                @current-change="handlePostPage"
              />
            </div>
          </el-card>
        </div>

        <!-- 积分管理 -->
        <div v-if="activeTab === 'points'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-input
                v-model="pointsKeyword"
                placeholder="搜索用户名"
                prefix-icon="Search"
                style="width: 200px"
                @keyup.enter="fetchPointsLogs"
                clearable
              />
              <el-button type="primary" @click="fetchPointsLogs">搜索</el-button>
              <el-button type="success" @click="showAddPointsDialog = true">手动调整积分</el-button>
            </div>

            <el-table :data="pointsLogs" v-loading="loading" border stripe>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column prop="username" label="用户" width="120" />
              <el-table-column prop="points" label="积分变动" width="120" align="center">
                <template #default="scope">
                  <span :class="scope.row.points > 0 ? 'points-plus' : 'points-minus'">
                    {{ scope.row.points > 0 ? '+' : '' }}{{ scope.row.points }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="reason" label="变动原因" min-width="200" />
              <el-table-column prop="createTime" label="时间" width="180" :formatter="formatTime" />
            </el-table>

            <div class="pager">
              <el-pagination
                background
                layout="total, prev, pager, next"
                :total="pointsTotal"
                :page-size="pointsSize"
                @current-change="handlePointsPage"
              />
            </div>
          </el-card>

          <!-- 手动调整积分对话框 -->
          <el-dialog v-model="showAddPointsDialog" title="手动调整积分" width="400px">
            <el-form :model="pointsForm" :rules="pointsRules" ref="pointsFormRef">
              <el-form-item label="用户ID" prop="userId">
                <el-input v-model="pointsForm.userId" placeholder="请输入用户ID" />
              </el-form-item>
              <el-form-item label="积分变动" prop="points">
                <el-input v-model="pointsForm.points" placeholder="正数为增加，负数为扣除" />
              </el-form-item>
              <el-form-item label="变动原因" prop="reason">
                <el-input v-model="pointsForm.reason" placeholder="请输入变动原因" />
              </el-form-item>
            </el-form>
            <template #footer>
              <el-button @click="showAddPointsDialog = false">取消</el-button>
              <el-button type="primary" @click="submitPointsAdjustment">确定</el-button>
            </template>
          </el-dialog>
        </div>

        <!-- 管理员管理 -->
        <div v-if="activeTab === 'admins'" class="manage-section">
          <el-card>
            <div class="toolbar">
              <el-input 
                v-model="adminKeyword" 
                placeholder="搜索管理员用户名" 
                prefix-icon="Search"
                style="width: 200px" 
                @keyup.enter="fetchAdmins"
                clearable
              />
              <el-button type="primary" @click="fetchAdmins">搜索</el-button>
              <el-button type="success" @click="showAddAdminDialog = true">添加管理员</el-button>
            </div>

            <el-table :data="admins" v-loading="loading" border stripe>
              <el-table-column prop="id" label="ID" width="80" align="center" />
              <el-table-column prop="username" label="用户名" width="200" />
              <el-table-column prop="createTime" label="创建时间" width="180" :formatter="formatTime" />
              <el-table-column label="操作" width="100" align="center">
                <template #default="scope">
                  <el-button
                    size="small"
                    type="danger"
                    @click="deleteAdmin(scope.row.id)"
                    :disabled="scope.row.id === 1"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>

          <!-- 添加管理员对话框 -->
          <el-dialog v-model="showAddAdminDialog" title="添加管理员" width="400px">
            <el-form :model="adminForm" :rules="adminRules" ref="adminFormRef">
              <el-form-item label="用户名" prop="username">
                <el-input v-model="adminForm.username" placeholder="请输入管理员用户名" />
              </el-form-item>
              <el-form-item label="密码" prop="password">
                <el-input v-model="adminForm.password" type="password" placeholder="请输入密码" />
              </el-form-item>
            </el-form>
            <template #footer>
              <el-button @click="showAddAdminDialog = false">取消</el-button>
              <el-button type="primary" @click="submitAddAdmin">确定</el-button>
            </template>
          </el-dialog>
        </div>

        <!-- 通用对话框 (放在主容器末尾) -->
        <!-- 新增用户对话框 -->
        <el-dialog v-model="showAddUserDialog" title="新增用户" width="500px">
            <el-form :model="userForm" :rules="userRules" ref="userFormRef" label-width="80px">
              <el-form-item label="头像">
                <el-upload
                  class="avatar-uploader"
                  action="/api/user/upload-avatar"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                >
                  <img v-if="userForm.avatar" :src="userForm.avatar" class="avatar-preview" />
                  <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                </el-upload>
              </el-form-item>
              <el-form-item label="用户名" prop="username">
                <el-input v-model="userForm.username" placeholder="请输入用户名" />
              </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input v-model="userForm.password" type="password" placeholder="请输入密码" />
            </el-form-item>
            <el-form-item label="学号" prop="studentId">
              <el-input v-model="userForm.studentId" placeholder="请输入学号" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="userForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="userForm.phone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="校区" prop="campus">
              <el-select v-model="userForm.campus" placeholder="请选择校区">
                <el-option label="本部" value="本部" />
                <el-option label="南校区" value="南校区" />
                <el-option label="北校区" value="北校区" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="userForm.status" placeholder="请选择状态">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showAddUserDialog = false">取消</el-button>
            <el-button type="primary" @click="submitAddUser">确定</el-button>
          </template>
        </el-dialog>

        <!-- 编辑用户对话框 -->
        <el-dialog v-model="showEditUserDialog" title="编辑用户" width="500px">
            <el-form :model="editUserForm" :rules="userRules" ref="editUserFormRef" label-width="80px">
              <el-form-item label="头像">
                <el-upload
                  class="avatar-uploader"
                  action="/api/user/upload-avatar"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                >
                  <img v-if="editUserForm.avatar" :src="editUserForm.avatar" class="avatar-preview" />
                  <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                </el-upload>
              </el-form-item>
              <el-form-item label="用户名" prop="username">
                <el-input v-model="editUserForm.username" placeholder="请输入用户名" />
              </el-form-item>
            <el-form-item label="学号" prop="studentId">
              <el-input v-model="editUserForm.studentId" placeholder="请输入学号" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="editUserForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="editUserForm.phone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="校区" prop="campus">
              <el-select v-model="editUserForm.campus" placeholder="请选择校区">
                <el-option label="本部" value="本部" />
                <el-option label="南校区" value="南校区" />
                <el-option label="北校区" value="北校区" />
              </el-select>
            </el-form-item>
            <el-form-item label="信用分" prop="creditScore">
              <el-input-number v-model="editUserForm.creditScore" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="积分" prop="points">
              <el-input-number v-model="editUserForm.points" :min="0" />
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="editUserForm.status" placeholder="请选择状态">
                <el-option label="正常" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showEditUserDialog = false">取消</el-button>
            <el-button type="primary" @click="submitEditUser">确定</el-button>
          </template>
        </el-dialog>

        <!-- 新增物品对话框 -->
        <el-dialog v-model="showAddItemDialog" title="新增物品" width="600px">
            <el-form :model="itemForm" :rules="itemRules" ref="itemFormRef" label-width="80px">
              <el-form-item label="物品图片">
                <el-upload
                  action="/api/item/upload"
                  list-type="picture-card"
                  :on-success="handleItemImageSuccess"
                  multiple
                >
                  <el-icon><Plus /></el-icon>
                </el-upload>
              </el-form-item>
              <el-form-item label="物品名称" prop="title">
                <el-input v-model="itemForm.title" placeholder="请输入物品名称" />
              </el-form-item>
            <el-form-item label="物品描述" prop="description">
              <el-input v-model="itemForm.description" type="textarea" :rows="3" placeholder="请输入物品描述" />
            </el-form-item>
            <el-form-item label="分类" prop="category">
              <el-select v-model="itemForm.category" placeholder="请选择分类">
                <el-option label="电子产品" value="电子产品" />
                <el-option label="书籍文具" value="书籍文具" />
                <el-option label="生活用品" value="生活用品" />
                <el-option label="服装配饰" value="服装配饰" />
                <el-option label="运动器材" value="运动器材" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
            <el-form-item label="价格" prop="price">
              <el-input-number v-model="itemForm.price" :min="0" :precision="2" />
            </el-form-item>
            <el-form-item label="校区" prop="campus">
              <el-select v-model="itemForm.campus" placeholder="请选择校区">
                <el-option label="本部" value="本部" />
                <el-option label="南校区" value="南校区" />
                <el-option label="北校区" value="北校区" />
              </el-select>
            </el-form-item>
            <el-form-item label="发布用户" prop="userId">
              <el-input :value="adminInfo.username" disabled />
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="itemForm.status" placeholder="请选择状态">
                <el-option label="上架中" :value="1" />
                <el-option label="已下架" :value="0" />
              </el-select>
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showAddItemDialog = false">取消</el-button>
            <el-button type="primary" @click="submitAddItem">确定</el-button>
          </template>
        </el-dialog>

        <!-- 编辑物品对话框 -->
        <el-dialog v-model="showEditItemDialog" title="编辑物品" width="600px">
          <el-form :model="editItemForm" :rules="itemRules" ref="editItemFormRef" label-width="80px">
            <el-form-item label="物品图片">
              <el-upload
                action="/api/item/upload"
                list-type="picture-card"
                :on-success="handleEditItemImageSuccess"
                :file-list="editItemFileList"
                :on-remove="handleEditItemImageRemove"
                multiple
              >
                <el-icon><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item label="物品名称" prop="title">
              <el-input v-model="editItemForm.title" placeholder="请输入物品名称" />
            </el-form-item>
            <el-form-item label="物品描述" prop="description">
              <el-input v-model="editItemForm.description" type="textarea" :rows="3" placeholder="请输入物品描述" />
            </el-form-item>
            <el-form-item label="分类" prop="category">
              <el-select v-model="editItemForm.category" placeholder="请选择分类">
                <el-option label="电子产品" value="电子产品" />
                <el-option label="书籍文具" value="书籍文具" />
                <el-option label="生活用品" value="生活用品" />
                <el-option label="服装配饰" value="服装配饰" />
                <el-option label="运动器材" value="运动器材" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
            <el-form-item label="价格" prop="price">
              <el-input-number v-model="editItemForm.price" :min="0" :precision="2" />
            </el-form-item>
            <el-form-item label="校区" prop="campus">
              <el-select v-model="editItemForm.campus" placeholder="请选择校区">
                <el-option label="本部" value="本部" />
                <el-option label="南校区" value="南校区" />
                <el-option label="北校区" value="北校区" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="editItemForm.status" placeholder="请选择状态">
                <el-option label="上架中" :value="1" />
                <el-option label="已下架" :value="0" />
                <el-option label="已售出" :value="2" />
                <el-option label="已置换" :value="3" />
              </el-select>
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showEditItemDialog = false">取消</el-button>
            <el-button type="primary" @click="submitEditItem">确定</el-button>
          </template>
        </el-dialog>

        <!-- 新增帖子对话框 -->
        <el-dialog v-model="showAddPostDialog" title="新增帖子" width="600px">
            <el-form :model="postForm" :rules="postRules" ref="postFormRef" label-width="80px">
              <el-form-item label="动态图片">
                <el-upload
                  action="/api/item/upload"
                  list-type="picture-card"
                  :on-success="handlePostImageSuccess"
                  multiple
                >
                  <el-icon><Plus /></el-icon>
                </el-upload>
              </el-form-item>
              <el-form-item label="帖子标题" prop="title">
                <el-input v-model="postForm.title" placeholder="请输入帖子标题" />
              </el-form-item>
            <el-form-item label="帖子内容" prop="content">
              <el-input v-model="postForm.content" type="textarea" :rows="5" placeholder="请输入帖子内容" />
            </el-form-item>
            <el-form-item label="发布用户" prop="userId">
              <el-input :value="adminInfo.username" disabled />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showAddPostDialog = false">取消</el-button>
            <el-button type="primary" @click="submitAddPost">确定</el-button>
          </template>
        </el-dialog>

        <!-- 编辑帖子对话框 -->
        <el-dialog v-model="showEditPostDialog" title="编辑帖子" width="600px">
          <el-form :model="editPostForm" :rules="postRules" ref="editPostFormRef" label-width="80px">
            <el-form-item label="动态图片">
              <el-upload
                action="/api/item/upload"
                list-type="picture-card"
                :on-success="handleEditPostImageSuccess"
                :file-list="editPostFileList"
                :on-remove="handleEditPostImageRemove"
                multiple
              >
                <el-icon><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item label="帖子标题" prop="title">
              <el-input v-model="editPostForm.title" placeholder="请输入帖子标题" />
            </el-form-item>
            <el-form-item label="帖子内容" prop="content">
              <el-input v-model="editPostForm.content" type="textarea" :rows="5" placeholder="请输入帖子内容" />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showEditPostDialog = false">取消</el-button>
            <el-button type="primary" @click="submitEditPost">确定</el-button>
          </template>
        </el-dialog>
      </div>
    </main>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Monitor, User, Goods, Document, Warning,
  SwitchButton, HomeFilled, Search, UserFilled,
  ChatDotRound, Postcard, Coin, Plus, TrendCharts, DocumentChecked
} from '@element-plus/icons-vue'
import AnalyticsDashboard from '@/components/AnalyticsDashboard.vue'
import ItemAuditList from '@/components/ItemAuditList.vue'
import PostAuditList from '@/components/PostAuditList.vue'

const router = useRouter()
const activeTab = ref('stats')
const auditActiveTab = ref('items')
const loading = ref(false)

const menuItems = [
  { id: 'stats', label: '数据概览', icon: 'Monitor' },
  { id: 'analytics', label: '统计分析', icon: 'TrendCharts' },
  { id: 'audit', label: '审核管理', icon: 'DocumentChecked' },
  { id: 'users', label: '用户管理', icon: 'User' },
  { id: 'items', label: '物品管理', icon: 'Goods' },
  { id: 'orders', label: '订单管理', icon: 'Document' },
  { id: 'comments', label: '评论管理', icon: 'ChatDotRound' },
  { id: 'posts', label: '社区管理', icon: 'Postcard' },
  { id: 'points', label: '积分管理', icon: 'Coin' },
  { id: 'reports', label: '举报处理', icon: 'Warning' },
  { id: 'admins', label: '管理员管理', icon: 'UserFilled' }
]

const adminInfo = ref(JSON.parse(localStorage.getItem('admin') || '{}'))

const currentMenuLabel = computed(() => {
  return menuItems.find(item => item.id === activeTab.value)?.label || ''
})

// 数据逻辑保持不变...
const userKeyword = ref('')
const userStatus = ref(null)
const userPage = ref(1)
const userSize = ref(10)
const userTotal = ref(0)
const users = ref([])

const itemKeyword = ref('')
const itemStatus = ref(null)
const itemCampus = ref('')
const itemPage = ref(1)
const itemSize = ref(10)
const itemTotal = ref(0)
const items = ref([])

const reportStatus = ref(null)
const reportPage = ref(1)
const reportSize = ref(10)
const reportTotal = ref(0)
const reports = ref([])

// 订单管理
const orderStatus = ref(null)
const orderPage = ref(1)
const orderSize = ref(10)
const orderTotal = ref(0)
const orders = ref([])

// 评论管理
const commentKeyword = ref('')
const commentPage = ref(1)
const commentSize = ref(10)
const commentTotal = ref(0)
const comments = ref([])

// 帖子管理
const postKeyword = ref('')
const postPage = ref(1)
const postSize = ref(10)
const postTotal = ref(0)
const posts = ref([])

// 积分管理
const pointsKeyword = ref('')
const pointsPage = ref(1)
const pointsSize = ref(10)
const pointsTotal = ref(0)
const pointsLogs = ref([])
const showAddPointsDialog = ref(false)
const pointsForm = reactive({
  userId: '',
  points: '',
  reason: ''
})
const pointsRules = {
  userId: [{ required: true, message: '请输入用户ID', trigger: 'blur' }],
  points: [{ required: true, message: '请输入积分变动', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入变动原因', trigger: 'blur' }]
}

// 用户管理对话框
const showAddUserDialog = ref(false)
const showEditUserDialog = ref(false)
const userForm = reactive({
  username: '',
  password: '',
  studentId: '',
  avatar: '',
  email: '',
  phone: '',
  campus: '',
  status: 1
})
const editUserForm = reactive({
  id: null,
  username: '',
  studentId: '',
  avatar: '',
  email: '',
  phone: '',
  campus: '',
  creditScore: 100,
  points: 0,
  status: 1
})
const userRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  studentId: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  email: [{ type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 物品管理对话框
const showAddItemDialog = ref(false)
const showEditItemDialog = ref(false)
const editItemFileList = ref([])
const itemForm = reactive({
  title: '',
  description: '',
  category: '',
  price: 0,
  campus: '',
  userId: JSON.parse(localStorage.getItem('admin') || '{}').id || 1, 
  images: '',
  status: 1
})
const editItemForm = reactive({
  id: null,
  title: '',
  description: '',
  category: '',
  price: 0,
  campus: '',
  images: '',
  status: 1
})
const itemRules = {
  title: [{ required: true, message: '请输入物品名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入物品描述', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  campus: [{ required: true, message: '请选择校区', trigger: 'change' }]
}

// 帖子管理对话框
const showAddPostDialog = ref(false)
const showEditPostDialog = ref(false)
const editPostFileList = ref([])
const postForm = reactive({
  title: '',
  content: '',
  images: '',
  userId: JSON.parse(localStorage.getItem('admin') || '{}').id || 1
})
const editPostForm = reactive({
  id: null,
  title: '',
  content: '',
  images: ''
})
const postRules = {
  title: [{ required: true, message: '请输入帖子标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入帖子内容', trigger: 'blur' }]
}

// 管理员管理
const adminKeyword = ref('')
const admins = ref([])
const showAddAdminDialog = ref(false)
const adminForm = reactive({
  username: '',
  password: ''
})
const adminRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const stats = reactive({
  userCount: 0,
  itemCount: 0,
  orderCount: 0,
  reportCount: 0,
  topPoints: [],
  latestOrders: []
})

const goHome = () => router.push('/')
const logout = () => {
  localStorage.removeItem('admin')
  router.push('/admin/login')
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const res = await request.get('/admin/users', {
      params: { page: userPage.value, size: userSize.value, keyword: userKeyword.value, status: userStatus.value }
    })
    users.value = res.records
    userTotal.value = res.total
  } finally {
    loading.value = false
  }
}

const handleUserPage = (val) => {
  userPage.value = val
  fetchUsers()
}

const setUserStatus = async (id, status) => {
  await request.put(`/admin/users/${id}/status`, null, { params: { status } })
  ElMessage.success('状态已更新')
  fetchUsers()
}

// 用户管理方法
const openAddUserDialog = () => {
  console.log('Opening add user dialog')
  showAddUserDialog.value = true
}

const submitAddUser = async () => {
  await request.post('/admin/users', userForm)
  ElMessage.success('用户添加成功')
  showAddUserDialog.value = false
  Object.assign(userForm, {
    username: '',
    password: '',
    studentId: '',
    email: '',
    phone: '',
    campus: '',
    status: 1
  })
  fetchUsers()
}

const editUser = (user) => {
  Object.assign(editUserForm, {
    id: user.id,
    username: user.username,
    studentId: user.studentId,
    avatar: user.avatar,
    email: user.email,
    phone: user.phone,
    campus: user.campus,
    creditScore: user.creditScore,
    points: user.points,
    status: user.status
  })
  showEditUserDialog.value = true
}

const submitEditUser = async () => {
  await request.put(`/admin/users/${editUserForm.id}`, editUserForm)
  ElMessage.success('用户更新成功')
  showEditUserDialog.value = false
  fetchUsers()
}

const deleteUser = async (id) => {
  await ElMessageBox.confirm('确定要删除这个用户吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await request.delete(`/admin/users/${id}`)
  ElMessage.success('删除成功')
  fetchUsers()
}

const handleAvatarSuccess = (res) => {
  if (res.code === 200) {
    if (showAddUserDialog.value) userForm.avatar = res.data
    else if (showEditUserDialog.value) editUserForm.avatar = res.data
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error(res.message || '上传失败')
  }
}

// 物品管理方法
const openAddItemDialog = () => {
  console.log('Opening add item dialog')
  showAddItemDialog.value = true
}

const handleItemImageSuccess = (res) => {
  if (res.code === 200) {
    // 物品图片通常是 JSON 数组字符串
    let currentImages = []
    try {
      currentImages = JSON.parse(itemForm.images || '[]')
    } catch (e) {
      currentImages = []
    }
    currentImages.push(res.data)
    itemForm.images = JSON.stringify(currentImages)
    ElMessage.success('图片上传成功')
  } else {
    ElMessage.error(res.message || '上传失败')
  }
}

const handleEditItemImageSuccess = (res) => {
  if (res.code === 200) {
    let currentImages = []
    try {
      currentImages = JSON.parse(editItemForm.images || '[]')
    } catch (e) {
      currentImages = []
    }
    currentImages.push(res.data)
    editItemForm.images = JSON.stringify(currentImages)
    ElMessage.success('图片上传成功')
  } else {
    ElMessage.error(res.message || '上传失败')
  }
}

const handleEditItemImageRemove = (file) => {
  let url = file.url
  if (file.response && file.response.data) {
    url = file.response.data
  }
  let currentImages = []
  try {
    currentImages = JSON.parse(editItemForm.images || '[]')
  } catch (e) {
    currentImages = []
  }
  const index = currentImages.indexOf(url)
  if (index > -1) {
    currentImages.splice(index, 1)
    editItemForm.images = JSON.stringify(currentImages)
  }
}

const submitAddItem = async () => {
  await request.post('/admin/items', itemForm)
  ElMessage.success('物品添加成功')
  showAddItemDialog.value = false
  Object.assign(itemForm, {
    title: '',
    description: '',
    category: '',
    price: 0,
    campus: '',
    userId: adminInfo.value.id || 1,
    images: '',
    status: 1
  })
  fetchItems()
}

const editItem = (item) => {
  Object.assign(editItemForm, {
    id: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    price: item.price,
    campus: item.campus,
    images: item.images,
    status: item.status
  })

  // 处理图片列表预览
  editItemFileList.value = []
  if (item.images) {
    try {
      const imgs = JSON.parse(item.images)
      if (Array.isArray(imgs)) {
        editItemFileList.value = imgs.map(url => ({ url }))
      } else if (typeof imgs === 'string') {
        editItemFileList.value = [{ url: imgs }]
      }
    } catch (e) {
      editItemFileList.value = [{ url: item.images }]
    }
  }

  showEditItemDialog.value = true
}

const submitEditItem = async () => {
  await request.put(`/admin/items/${editItemForm.id}`, editItemForm)
  ElMessage.success('物品更新成功')
  showEditItemDialog.value = false
  fetchItems()
}

const deleteItem = async (id) => {
  await ElMessageBox.confirm('确定要删除这个物品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
  await request.delete(`/admin/items/${id}`)
  ElMessage.success('删除成功')
  fetchItems()
}

// 帖子管理方法
const openAddPostDialog = () => {
  console.log('Opening add post dialog')
  showAddPostDialog.value = true
}

const handlePostImageSuccess = (res) => {
  if (res.code === 200) {
    let currentImages = []
    try {
      currentImages = JSON.parse(postForm.images || '[]')
    } catch (e) {
      currentImages = []
    }
    currentImages.push(res.data)
    postForm.images = JSON.stringify(currentImages)
    ElMessage.success('动态图片上传成功')
  } else {
    ElMessage.error(res.message || '上传失败')
  }
}

const submitAddPost = async () => {
  await request.post('/admin/posts', postForm)
  ElMessage.success('帖子添加成功')
  showAddPostDialog.value = false
  Object.assign(postForm, {
    title: '',
    content: '',
    userId: adminInfo.value.id || 1,
    images: ''
  })
  fetchPosts()
}

const fetchItems = async () => {
  loading.value = true
  try {
    const res = await request.get('/admin/items', {
      params: { page: itemPage.value, size: itemSize.value, keyword: itemKeyword.value, status: itemStatus.value }
    })
    items.value = res.records
    itemTotal.value = res.total
  } finally {
    loading.value = false
  }
}

const handleItemPage = (val) => {
  itemPage.value = val
  fetchItems()
}

const setItemStatus = async (id, status) => {
  await request.put(`/admin/items/${id}/status`, null, { params: { status } })
  ElMessage.success('操作成功')
  fetchItems()
}

const fetchReports = async () => {
  const res = await request.get('/admin/reports', {
    params: { page: reportPage.value, size: reportSize.value, status: reportStatus.value }
  })
  reports.value = res.records
  reportTotal.value = res.total
}

const processReport = async (id, result) => {
  await request.put(`/admin/reports/${id}/process`, null, { params: { result } })
  ElMessage.success('处理已记录')
  fetchReports()
}

const fetchStats = async () => {
  const res = await request.get('/admin/stats')
  Object.assign(stats, res)
}

const statusText = (status) => {
  const map = { 1: '上架中', 0: '已下架', 2: '已售出', 3: '已置换' }
  return map[status] || status
}

const statusTagType = (status) => {
  const map = { 1: 'success', 0: 'info', 2: 'warning', 3: 'primary' }
  return map[status] || ''
}

const reportTypeTag = (type) => {
  const map = { user: 'warning', item: 'primary', post: 'success' }
  return map[type] || ''
}

const reportTypeText = (type) => {
  const map = { user: '用户', item: '物品', post: '帖子' }
  return map[type] || type
}

const getPrimaryImage = (imagesStr) => {
  if (!imagesStr) return ''
  try {
    const images = JSON.parse(imagesStr)
    return Array.isArray(images) && images.length > 0 ? images[0] : imagesStr
  } catch (e) {
    return imagesStr // 可能本身就是个 URL 字符串
  }
}

const formatTime = (row, column, cellValue, index) => {
  // 如果是直接调用（如 timeline 中），参数就是时间值
  const time = typeof row === 'string' || Array.isArray(row) ? row : cellValue
  
  if (!time) return ''
  
  // 处理后端返回的数组格式 [yyyy, mm, dd, hh, mm, ss]
  if (Array.isArray(time)) {
    const [y, m, d, h, min, s] = time
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  
  try {
    const date = new Date(time)
    if (isNaN(date.getTime())) return time
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch (error) {
    return time
  }
}

// 订单管理方法
const fetchOrders = async () => {
  loading.value = true
  try {
    const res = await request.get('/admin/orders', {
      params: { page: orderPage.value, size: orderSize.value, status: orderStatus.value }
    })
    orders.value = res.records
    orderTotal.value = res.total
  } finally {
    loading.value = false
  }
}

const handleOrderPage = (val) => {
  orderPage.value = val
  fetchOrders()
}

const setOrderStatus = async (id, status) => {
  await request.put(`/admin/orders/${id}/status`, null, { params: { status } })
  ElMessage.success('操作成功')
  fetchOrders()
}

const orderStatusType = (status) => {
  const map = { 0: 'warning', 1: 'success', 2: 'danger' }
  return map[status] || ''
}

const orderStatusText = (status) => {
  const map = { 0: '待处理', 1: '已完成', 2: '已取消' }
  return map[status] || status
}

// 评论管理方法
const fetchComments = async () => {
  loading.value = true
  try {
    const res = await request.get('/admin/comments', {
      params: { page: commentPage.value, size: commentSize.value, keyword: commentKeyword.value }
    })
    comments.value = res.records
    commentTotal.value = res.total
  } finally {
    loading.value = false
  }
}

const handleCommentPage = (val) => {
  commentPage.value = val
  fetchComments()
}

const deleteComment = async (id) => {
  await request.delete(`/admin/comments/${id}`)
  ElMessage.success('删除成功')
  fetchComments()
}

// 帖子管理方法
const fetchPosts = async () => {
  loading.value = true
  try {
    const res = await request.get('/admin/posts', {
      params: { page: postPage.value, size: postSize.value, keyword: postKeyword.value }
    })
    posts.value = res.records
    postTotal.value = res.total
  } finally {
    loading.value = false
  }
}

const handlePostPage = (val) => {
  postPage.value = val
  fetchPosts()
}

const editPost = (post) => {
  Object.assign(editPostForm, {
    id: post.id,
    title: post.title,
    content: post.content,
    images: post.images
  })
  
  // 处理图片列表预览
  editPostFileList.value = []
  if (post.images) {
    try {
      const imgs = JSON.parse(post.images)
      if (Array.isArray(imgs)) {
        editPostFileList.value = imgs.map(url => ({ url }))
      } else if (typeof imgs === 'string') {
        editPostFileList.value = [{ url: imgs }]
      }
    } catch (e) {
      editPostFileList.value = [{ url: post.images }]
    }
  }
  
  showEditPostDialog.value = true
}

const submitEditPost = async () => {
  await request.put(`/admin/posts/${editPostForm.id}`, editPostForm)
  ElMessage.success('帖子更新成功')
  showEditPostDialog.value = false
  fetchPosts()
}

const handleEditPostImageSuccess = (res) => {
  if (res.code === 200) {
    let currentImages = []
    try {
      currentImages = JSON.parse(editPostForm.images || '[]')
    } catch (e) {
      currentImages = []
    }
    currentImages.push(res.data)
    editPostForm.images = JSON.stringify(currentImages)
    ElMessage.success('动态图片上传成功')
  } else {
    ElMessage.error(res.message || '上传失败')
  }
}

const handleEditPostImageRemove = (file) => {
  let url = file.url
  if (file.response && file.response.data) {
    url = file.response.data
  }
  let currentImages = []
  try {
    currentImages = JSON.parse(editPostForm.images || '[]')
  } catch (e) {
    currentImages = []
  }
  const index = currentImages.indexOf(url)
  if (index > -1) {
    currentImages.splice(index, 1)
    editPostForm.images = JSON.stringify(currentImages)
  }
}

const deletePost = async (id) => {
  await request.delete(`/admin/posts/${id}`)
  ElMessage.success('删除成功')
  fetchPosts()
}

// 积分管理方法
const fetchPointsLogs = async () => {
  loading.value = true
  try {
    const res = await request.get('/admin/points', {
      params: { page: pointsPage.value, size: pointsSize.value, keyword: pointsKeyword.value }
    })
    pointsLogs.value = res.records
    pointsTotal.value = res.total
  } finally {
    loading.value = false
  }
}

const handlePointsPage = (val) => {
  pointsPage.value = val
  fetchPointsLogs()
}

const submitPointsAdjustment = async () => {
  await request.post('/admin/points/adjust', pointsForm)
  ElMessage.success('积分调整成功')
  showAddPointsDialog.value = false
  Object.assign(pointsForm, { userId: '', points: '', reason: '' })
  fetchPointsLogs()
}

// 管理员管理方法
const fetchAdmins = async () => {
  loading.value = true
  try {
    const res = await request.get('/admin/admins', {
      params: { keyword: adminKeyword.value }
    })
    admins.value = res
  } finally {
    loading.value = false
  }
}

const submitAddAdmin = async () => {
  await request.post('/admin/admins', adminForm)
  ElMessage.success('管理员添加成功')
  showAddAdminDialog.value = false
  Object.assign(adminForm, { username: '', password: '' })
  fetchAdmins()
}

const deleteAdmin = async (id) => {
  await request.delete(`/admin/admins/${id}`)
  ElMessage.success('删除成功')
  fetchAdmins()
}

onMounted(() => {
  fetchUsers()
  fetchItems()
  fetchReports()
  fetchOrders()
  fetchComments()
  fetchPosts()
  fetchPointsLogs()
  fetchAdmins()
  fetchStats()
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f0f2f5;
}

/* 侧边栏 */
.admin-sidebar {
  width: 240px;
  background-color: #001529;
  color: #fff;
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
  z-index: 100;
}

.sidebar-logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 20px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.05);
}

.sidebar-nav {
  flex: 1;
  padding: 16px 0;
}

.nav-item {
  height: 50px;
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s;
  color: rgba(255, 255, 255, 0.65);
}

.nav-item:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.05);
}

.nav-item.active {
  color: #fff;
  background: var(--el-color-primary);
}

.sidebar-footer {
  padding: 16px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-item.logout {
  color: #ff4d4f;
}

/* 主体内容 */
.admin-main {
  flex: 1;
  margin-left: 240px;
  display: flex;
  flex-direction: column;
}

.admin-header {
  height: 64px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  position: sticky;
  top: 0;
  z-index: 99;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.breadcrumb .parent { color: var(--text-secondary); }
.breadcrumb .current { font-weight: 600; color: var(--text-primary); }

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.admin-profile {
  display: flex;
  align-items: center;
  gap: 8px;
}

.admin-name {
  font-size: 14px;
  font-weight: 600;
}

.admin-content {
  padding: 24px;
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

.stat-card {
  background: #fff;
  padding: 24px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 54px;
  height: 54px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-icon.user { background: #e6f7ff; color: #1890ff; }
.stat-icon.item { background: #f6ffed; color: #52c41a; }
.stat-icon.order { background: #fff7e6; color: #fa8c16; }
.stat-icon.report { background: #fff1f0; color: #ff4d4f; }

.stat-label { color: var(--text-secondary); font-size: 14px; margin-bottom: 4px; }
.stat-value { font-size: 24px; font-weight: 700; color: var(--text-primary); }

/* 图表行 */
.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.points-badge {
  background: #fff7e6;
  color: #fa8c16;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
}

/* 通用组件样式 */
.toolbar {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.pager {
  margin-top: 24px;
  display: flex;
  justify-content: flex-end;
}

.score { font-weight: 600; }
.score.high { color: #52c41a; }
.score.low { color: #ff4d4f; }

.price { color: #ff4d4f; font-weight: 600; }

.status-dot {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.warning::before { background: #faad14; }
.status-dot.success::before { background: #52c41a; }

.processed-result { font-size: 13px; color: var(--text-secondary); }

.points-plus { color: #52c41a; font-weight: 600; }
.points-minus { color: #ff4d4f; font-weight: 600; }

.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
  line-height: 100px;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  display: block;
  object-fit: cover;
}

@media (max-width: 1024px) {
  .charts-row { grid-template-columns: 1fr; }
}
</style>

