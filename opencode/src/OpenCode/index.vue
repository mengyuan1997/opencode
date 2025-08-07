<template>
  <div class="opencode">
    <!-- 目录选择页面 -->
    <div v-if="showDirectorySelection" class="directory-selection">
      <div class="selection-header">
        <h2>{{ props.initialView === 'directory' ? '项目目录管理' : '选择项目目录' }}</h2>
        <p>{{ props.initialView === 'directory' ? '管理您的项目目录' : '请选择包含您项目的根目录' }}</p>
      </div>
      
      <!-- 目录管理模式 (codeDir) -->
      <div v-if="props.initialView === 'directory'" class="directory-management">
        <div class="management-actions">
          <el-button @click="selectDirectory" type="primary" :icon="Plus">添加目录</el-button>
        </div>
        
        <!-- 已添加的目录列表 -->
        <div v-if="commonDirectories.length > 0" class="directory-list">
          <h3>已添加的目录</h3>
          <div class="dir-list">
            <div
              v-for="(dir, index) in commonDirectories"
              :key="dir.path"
              class="dir-item"
              :class="{ disabled: dir.enabled === false }"
            >
              <div class="dir-info" @click="scanDirectory(dir.path)">
                <span class="dir-name">{{ dir.name }}</span>
                <span class="dir-path">{{ dir.path }}</span>
                <span class="dir-status">{{ dir.enabled !== false ? '已启用' : '已禁用' }}</span>
              </div>
              <div class="dir-actions">
                <el-button 
                  @click.stop="toggleDirectoryStatus(dir, index)" 
                  size="small" 
                  :type="dir.enabled !== false ? 'warning' : 'success'"
                >
                  {{ dir.enabled !== false ? '禁用' : '启用' }}
                </el-button>
                <el-button 
                  @click.stop="removeDirectory(index)" 
                  size="small" 
                  type="danger"
                  :icon="Delete"
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-else class="empty-directories">
          <p>还没有添加任何项目目录</p>
          <p>点击"添加目录"按钮来添加您的第一个项目目录</p>
        </div>
      </div>
      
      <!-- 初始选择模式 (opencode首次使用) -->
      <div v-else class="selection-content">
        <el-button @click="selectDirectory" type="primary" size="large" :icon="Folder">
          选择目录
        </el-button>
        <div class="selection-help">
          选择包含您项目的根目录，我们将自动扫描其中的项目
        </div>
      </div>
    </div>

    <!-- 项目列表页面 (opencode模式) -->
    <div v-else-if="showProjectList" class="project-list-page">
      <div class="list-header">
        <h2>项目列表</h2>
        <p>使用上方搜索框快速查找项目</p>
      </div>
      
      <div class="project-grid">
        <div 
          v-for="project in filteredProjects" 
          :key="project.path"
          class="project-card"
          @click="openProjectWithDefaultEditor(project)"
        >
          <div class="project-icon">{{ getProjectIcon(project.type) }}</div>
          <div class="project-info">
            <h3 class="project-name">{{ project.name }}</h3>
            <p class="project-type">{{ project.type }}</p>
            <p class="project-path">{{ project.path }}</p>
            <p class="project-modified">{{ formatDate(project.lastModified) }}</p>
          </div>
        </div>
      </div>
      
      <div v-if="filteredProjects.length === 0" class="empty-state">
        <p>没有找到匹配的项目</p>
      </div>
    </div>

    <!-- 主界面 -->
    <div v-else class="main-content">
      <div class="header">
        <h2>项目快速打开</h2>
        <div class="actions">
          <el-button @click="selectDirectory" type="primary" :icon="Folder">选择目录</el-button>
          <el-button @click="refreshProjects" :disabled="loading" :loading="loading" :icon="Refresh">
            {{ loading ? '扫描中...' : '刷新' }}
          </el-button>
        </div>
      </div>

      <!-- 常用目录 -->
      <div class="common-dirs" v-if="commonDirectories.length > 0">
        <h3>常用目录</h3>
        <div class="dir-list">
          <div
            v-for="dir in commonDirectories"
            :key="dir.path"
            @click="scanDirectory(dir.path)"
            class="dir-item"
          >
            <span class="dir-name">{{ dir.name }}</span>
            <span class="dir-path">{{ dir.path }}</span>
          </div>
        </div>
      </div>

      <!-- 当前扫描目录 -->
      <div v-if="currentDirectory" class="current-dir">
        <h3>当前目录: {{ currentDirectory }}</h3>
        <div class="scan-info">
          <span>找到 {{ projects.length }} 个项目</span>
          <span v-if="loading" class="loading">扫描中...</span>
        </div>
      </div>

      <!-- 项目列表 -->
      <div class="projects" v-if="projects.length > 0">
        <div
          v-for="project in projects"
          :key="project.path"
          class="project-item"
          @click="selectProject(project)"
          :class="{ active: selectedProject?.path === project.path }"
        >
          <div class="project-info">
            <div class="project-name">{{ project.name }}</div>
            <div class="project-type">{{ project.type }}</div>
            <div class="project-path">{{ project.path }}</div>
            <div class="project-time">{{ formatTime(project.lastModified) }}</div>
          </div>
          <div class="project-actions">
            <el-button
              v-for="editor in availableEditors"
              :key="editor.name"
              @click.stop="openProject(project, editor)"
              size="small"
              type="primary"
              :title="`用 ${editor.name} 打开`"
            >
              <span class="editor-icon">{{ editor.icon }}</span>
              <span class="editor-text">{{ editor.name }}</span>
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && projects.length === 0 && currentDirectory" class="empty-state">
        <p>在当前目录下没有找到项目</p>
        <p>请选择其他目录或检查目录权限</p>
      </div>

      <!-- 编辑器选择 -->
      <div v-if="availableEditors.length === 0" class="no-editors">
        <p>未检测到已安装的代码编辑器</p>
        <p>请确保已安装 VS Code、WebStorm 或 Sublime Text</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import {
  Folder,
  Refresh,
  Setting,
  ArrowLeft,
  Plus,
  Close,
  Edit,
  Delete,
  Check
} from '@element-plus/icons-vue'

const props = defineProps({
  enterAction: {
    type: Object,
    required: true
  },
  initialView: {
    type: String,
    default: 'main'
  }
})

// 响应式数据
const projects = ref([])
const availableEditors = ref([])
const customEditors = ref([])
const commonDirectories = ref([])
const currentDirectory = ref('')
const selectedProject = ref(null)
const loading = ref(false)
const showDirectorySelection = ref(false)
const showEditorPage = ref(false)
const showProjectList = ref(false)
const filteredProjects = ref([])

// 格式化时间
const formatTime = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

// 获取项目图标
const getProjectIcon = (type) => {
  const icons = {
    'Vue': '🟢',
    'React': '⚛️',
    'Angular': '🔴',
    'Node.js': '🟢',
    'Python': '🐍',
    'Java': '☕',
    'C#': '🔷',
    'PHP': '🐘',
    'Go': '🐹',
    'Rust': '🦀',
    'TypeScript': '🔷',
    'JavaScript': '💛',
    'HTML': '🌐',
    'CSS': '🎨',
    'Unknown': '📁'
  }
  return icons[type] || icons['Unknown']
}

// 使用默认编辑器打开项目
const openProjectWithDefaultEditor = (project) => {
  const defaultEditor = availableEditors.value.find(editor => editor.isDefault)
  if (defaultEditor) {
    openProject(project, defaultEditor)
  } else if (availableEditors.value.length > 0) {
    openProject(project, availableEditors.value[0])
  }
}

// 切换目录启用状态
const toggleDirectoryStatus = (dir, index) => {
  const config = window.services.readConfig('folders.json', { folders: [], commonFolders: [] })
  config.commonFolders[index].enabled = !config.commonFolders[index].enabled
  window.services.writeConfig('folders.json', config)
  
  // 更新本地状态
  commonDirectories.value[index].enabled = config.commonFolders[index].enabled
}

// 删除目录
const removeDirectory = (index) => {
  if (confirm('确定要删除这个目录吗？')) {
    const config = window.services.readConfig('folders.json', { folders: [], commonFolders: [] })
    config.commonFolders.splice(index, 1)
    window.services.writeConfig('folders.json', config)
    
    // 更新本地状态
    commonDirectories.value.splice(index, 1)
  }
}

// 检查是否需要显示目录选择页面
const checkDirectorySelection = () => {
  const config = window.services.readConfig('folders.json', { folders: [], commonFolders: [] })
  showDirectorySelection.value = config.commonFolders.length === 0
}

// 选择目录
const selectDirectory = async () => {
  try {
    const result = await window.services.selectDirectory()
    console.log('selectDirectory 返回结果:', result)
    if (result && result.success && result.path) {
      // 保存到配置
      const config = window.services.readConfig('folders.json', { folders: [], commonFolders: [] })
      const newFolder = {
        name: result.path.split('\\').pop() || result.path.split('/').pop(),
        path: result.path,
        enabled: true,
        lastScan: new Date().toISOString()
      }

      config.commonFolders.push(newFolder)
      window.services.writeConfig('folders.json', config)

      // 更新界面状态
      commonDirectories.value = config.commonFolders
      
      // 如果不是在目录管理模式下，隐藏目录选择页面
      if (props.initialView !== 'directory') {
        showDirectorySelection.value = false
        await scanDirectory(result.path)
      }
    } else {
      console.log('目录选择失败:', result?.error || '未知错误')
    }
  } catch (error) {
    console.error('选择目录失败:', error)
  }
}

// 初始化项目列表模式
const initProjectListMode = async () => {
  try {
    // 扫描所有已配置的目录
    const enabledDirectories = commonDirectories.value
      .filter(dir => dir.enabled !== false)
      .map(dir => dir.path)

    if (enabledDirectories.length > 0) {
      const scannedProjects = await window.services.scanProjects(enabledDirectories)
      projects.value = scannedProjects.sort((a, b) =>
        new Date(b.lastModified) - new Date(a.lastModified)
      )
      
      // 初始化过滤后的项目列表
      filteredProjects.value = projects.value
      
      // 设置uTools子输入框，用于搜索过滤
      if (window.utools && window.utools.setSubInput) {
        window.utools.setSubInput(({ text }) => {
          // 根据输入文本过滤项目
          if (!text.trim()) {
            filteredProjects.value = projects.value
          } else {
            const searchText = text.toLowerCase()
            filteredProjects.value = projects.value.filter(project =>
              project.name.toLowerCase().includes(searchText) ||
              project.path.toLowerCase().includes(searchText) ||
              project.type.toLowerCase().includes(searchText)
            )
          }
        }, '搜索项目...')
      }
      
      // 显示项目列表界面
      showProjectList.value = true
    }
  } catch (error) {
    console.error('初始化项目列表模式失败:', error)
  }
}

// 扫描所有已配置的目录
const scanAllDirectories = async () => {
  if (commonDirectories.value.length === 0) return

  loading.value = true
  currentDirectory.value = '所有项目目录'

  try {
    // 获取所有启用的目录路径
    const enabledDirectories = commonDirectories.value
      .filter(dir => dir.enabled !== false)
      .map(dir => dir.path)

    if (enabledDirectories.length > 0) {
      // 扫描所有目录
      const scannedProjects = await window.services.scanProjects(enabledDirectories)
      projects.value = scannedProjects.sort((a, b) =>
        new Date(b.lastModified) - new Date(a.lastModified)
      )
    } else {
      projects.value = []
    }
  } catch (error) {
    console.error('扫描所有目录失败:', error)
    projects.value = []
  } finally {
    loading.value = false
  }
}

// 扫描目录
const scanDirectory = async (dirPath) => {
  loading.value = true
  currentDirectory.value = dirPath

  try {
    // 传递目录数组给scanProjects函数，支持多层扫描
    const scannedProjects = await window.services.scanProjects([dirPath])
    projects.value = scannedProjects.sort((a, b) =>
      new Date(b.lastModified) - new Date(a.lastModified)
    )
  } catch (error) {
    console.error('扫描项目失败:', error)
    projects.value = []
  } finally {
    loading.value = false
  }
}

// 刷新项目列表
const refreshProjects = () => {
  if (currentDirectory.value === '所有项目目录') {
    // 如果当前显示的是所有目录的项目，重新扫描所有目录
    scanAllDirectories()
  } else if (currentDirectory.value) {
    // 如果是单个目录，扫描该目录
    scanDirectory(currentDirectory.value)
  }
}

// 选择项目
const selectProject = (project) => {
  selectedProject.value = project
}

// 打开项目
const openProject = async (project, editor) => {
  try {
    const result = await window.services.openProject(project.path, editor.command || editor.path)
    if (result.success) {
      console.log(`项目 ${project.name} 已用 ${editor.name} 打开`)
      // 关闭uTools窗口
      if (window.utools && window.utools.hideMainWindow) {
        window.utools.hideMainWindow()
      }
    } else {
      console.error('打开项目失败:', result.error)
    }
  } catch (error) {
    console.error('打开项目失败:', error)
  }
}

// 加载编辑器
const loadEditors = async () => {
  try {
    const editors = await window.services.detectEditors()
    availableEditors.value = editors
  } catch (error) {
    console.error('加载编辑器失败:', error)
    availableEditors.value = []
  }
}

// 加载常用目录
const loadCommonDirectories = () => {
  try {
    const config = window.services.readConfig('folders.json', { folders: [], commonFolders: [] })
    commonDirectories.value = config.commonFolders || []
  } catch (error) {
    console.error('加载常用目录失败:', error)
    commonDirectories.value = []
  }
}

// 组件挂载时的初始化
onMounted(async () => {
  console.log('OpenCode 组件挂载，initialView:', props.initialView)
  
  // 加载基础数据
  await loadEditors()
  loadCommonDirectories()
  
  // 根据不同的初始视图进行相应的初始化
  if (props.initialView === 'directory') {
    // 目录管理模式
    showDirectorySelection.value = true
  } else if (props.initialView === 'main') {
    // 主搜索模式 (opencode)
    const hasDirectories = commonDirectories.value.length > 0
    const hasEditors = availableEditors.value.length > 0
    
    if (hasDirectories && hasEditors) {
      // 如果已配置目录和编辑器，初始化项目列表模式
      await initProjectListMode()
    } else {
      // 否则显示引导页面
      showDirectorySelection.value = !hasDirectories
    }
  } else {
    // 其他模式，检查是否需要显示目录选择
    checkDirectorySelection()
    if (!showDirectorySelection.value) {
      await scanAllDirectories()
    }
  }
})
</script>

<style scoped>
.opencode {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h2 {
  margin: 0;
  color: #333;
}

.actions {
  display: flex;
  gap: 10px;
}

.common-dirs {
  margin-bottom: 20px;
}

.common-dirs h3 {
  margin-bottom: 10px;
  color: #333;
}

.dir-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dir-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.dir-item:hover {
  background: #e9ecef;
}

.dir-name {
  font-weight: 600;
  color: #333;
}

.dir-path {
  color: #666;
  font-size: 12px;
  margin-left: 10px;
}

.current-dir {
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
}

.current-dir h3 {
  margin: 0 0 10px 0;
  color: #333;
}

.scan-info {
  display: flex;
  gap: 15px;
  color: #666;
  font-size: 14px;
}

.loading {
  color: #409eff;
}

.projects {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.project-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.project-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.15);
}

.project-item.active {
  border-color: #409eff;
  background: #ecf5ff;
}

.project-info {
  flex: 1;
}

.project-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 5px 0;
}

.project-type {
  font-size: 12px;
  color: #409eff;
  background: #ecf5ff;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-block;
  margin: 0 0 5px 0;
}

.project-path {
  color: #666;
  font-size: 12px;
  margin: 0 0 5px 0;
}

.project-time {
  color: #999;
  font-size: 11px;
  margin: 0;
}

.project-actions {
  display: flex;
  gap: 8px;
}

.editor-icon {
  margin-right: 4px;
}

.editor-text {
  font-size: 12px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.empty-state p {
  margin: 8px 0;
}

.no-editors {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.no-editors p {
  margin: 8px 0;
}

/* 目录选择页面样式 */
.directory-selection {
  text-align: center;
  padding: 40px 20px;
}

.selection-header h2 {
  color: #333;
  margin-bottom: 10px;
}

.selection-header p {
  color: #666;
  margin-bottom: 30px;
}

.selection-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.selection-help {
  color: #666;
  font-size: 14px;
}

/* 目录管理样式 */
.directory-management {
  padding: 20px;
}

.management-actions {
  margin-bottom: 20px;
  text-align: center;
}

.directory-list h3 {
  margin-bottom: 15px;
  color: #333;
  font-size: 16px;
}

.dir-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e9ecef;
  transition: all 0.2s ease;
}

.dir-item:hover {
  background: #e9ecef;
  border-color: #dee2e6;
}

.dir-item.disabled {
  opacity: 0.6;
  background: #f1f3f4;
}

.dir-info {
  flex: 1;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dir-name {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.dir-path {
  color: #666;
  font-size: 12px;
  font-family: monospace;
}

.dir-status {
  color: #28a745;
  font-size: 12px;
  font-weight: 500;
}

.dir-item.disabled .dir-status {
  color: #dc3545;
}

.dir-actions {
  display: flex;
  gap: 8px;
}

.empty-directories {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.empty-directories p {
  margin: 8px 0;
}

/* 项目列表页面样式 */
.project-list-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.list-header {
  text-align: center;
  margin-bottom: 30px;
}

.list-header h2 {
  color: #333;
  margin-bottom: 10px;
}

.list-header p {
  color: #666;
  font-size: 14px;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.project-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: flex-start;
  gap: 15px;
}

.project-card:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

.project-icon {
  font-size: 32px;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 6px;
}

.project-info {
  flex: 1;
  min-width: 0;
}

.project-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.project-type {
  font-size: 12px;
  color: #409eff;
  background: #ecf5ff;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-block;
  margin: 0 0 8px 0;
}

.project-path {
  font-size: 12px;
  color: #666;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.project-modified {
  font-size: 11px;
  color: #999;
  margin: 0;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-state p {
  font-size: 16px;
  margin: 0;
}
</style>