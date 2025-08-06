<template>
  <div class="opencode">
    <div class="header">
      <h2>项目快速打开</h2>
      <div class="actions">
        <button @click="selectDirectory" class="btn-primary">选择目录</button>
        <button @click="refreshProjects" class="btn-secondary" :disabled="loading">
          {{ loading ? '扫描中...' : '刷新' }}
        </button>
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
          <button 
            v-for="editor in availableEditors" 
            :key="editor.name"
            @click.stop="openProject(project, editor)"
            class="editor-btn"
            :title="`用 ${editor.name} 打开`"
          >
            {{ editor.icon }} {{ editor.name }}
          </button>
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
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'

const props = defineProps({
  enterAction: {
    type: Object,
    required: true
  }
})

// 响应式数据
const projects = ref([])
const availableEditors = ref([])
const commonDirectories = ref([])
const currentDirectory = ref('')
const selectedProject = ref(null)
const loading = ref(false)

// 格式化时间
const formatTime = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 选择目录
const selectDirectory = async () => {
  try {
    const result = await window.services.selectDirectory()
    console.log('selectDirectory 返回结果:', result)
    if (result && result.success && result.path) {
      await scanDirectory(result.path)
    } else {
      console.log('目录选择失败:', result?.error || '未知错误')
    }
  } catch (error) {
    console.error('选择目录失败:', error)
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
  if (currentDirectory.value) {
    scanDirectory(currentDirectory.value)
  }
}

// 选择项目
const selectProject = (project) => {
  selectedProject.value = project
}

// 打开项目
const openProject = (project, editor) => {
  try {
    window.services.openProject(project.path, editor)
    // 隐藏uTools主窗口
    window.utools.hideMainWindow()
  } catch (error) {
    console.error('打开项目失败:', error)
  }
}

// 初始化
onMounted(async () => {
  try {
    // 获取可用编辑器
    availableEditors.value = window.services.detectInstalledEditors()
    
    // 获取常用目录配置
    const config = window.services.readConfig('folders.json', { folders: [], commonFolders: [] })
    commonDirectories.value = config.commonFolders || []
    
    // 如果有常用目录，默认扫描第一个
    if (commonDirectories.value.length > 0) {
      await scanDirectory(commonDirectories.value[0].path)
    }
  } catch (error) {
    console.error('初始化失败:', error)
  }
})
</script>

<style scoped>
.opencode {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e0e0e0;
}

.header h2 {
  margin: 0;
  color: #333;
}

.actions {
  display: flex;
  gap: 10px;
}

.btn-primary, .btn-secondary {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.btn-primary {
  background-color: #007acc;
  color: white;
}

.btn-primary:hover {
  background-color: #005a9e;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.common-dirs, .current-dir {
  margin-bottom: 20px;
}

.common-dirs h3, .current-dir h3 {
  margin: 0 0 10px 0;
  color: #555;
  font-size: 16px;
}

.dir-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.dir-item {
  padding: 8px 12px;
  background-color: #f8f8f8;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  flex-direction: column;
  min-width: 120px;
}

.dir-item:hover {
  background-color: #e8e8e8;
}

.dir-name {
  font-weight: bold;
  color: #333;
}

.dir-path {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.scan-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #666;
}

.loading {
  color: #007acc;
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
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.project-item:hover {
  border-color: #007acc;
  box-shadow: 0 2px 4px rgba(0, 122, 204, 0.1);
}

.project-item.active {
  border-color: #007acc;
  background-color: #f0f8ff;
}

.project-info {
  flex: 1;
}

.project-name {
  font-weight: bold;
  font-size: 16px;
  color: #333;
  margin-bottom: 4px;
}

.project-type {
  display: inline-block;
  padding: 2px 8px;
  background-color: #007acc;
  color: white;
  border-radius: 12px;
  font-size: 12px;
  margin-bottom: 4px;
}

.project-path {
  font-size: 13px;
  color: #666;
  margin-bottom: 2px;
}

.project-time {
  font-size: 12px;
  color: #999;
}

.project-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.editor-btn {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
  white-space: nowrap;
}

.editor-btn:hover {
  border-color: #007acc;
  background-color: #f0f8ff;
}

.empty-state, .no-editors {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.empty-state p, .no-editors p {
  margin: 8px 0;
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .opencode {
    color: #e0e0e0;
  }
  
  .header {
    border-bottom-color: #444;
  }
  
  .header h2 {
    color: #e0e0e0;
  }
  
  .btn-secondary {
    background-color: #444;
    color: #e0e0e0;
  }
  
  .btn-secondary:hover {
    background-color: #555;
  }
  
  .dir-item {
    background-color: #333;
  }
  
  .dir-item:hover {
    background-color: #444;
  }
  
  .dir-name {
    color: #e0e0e0;
  }
  
  .project-item {
    border-color: #444;
    background-color: #2a2a2a;
  }
  
  .project-item:hover {
    border-color: #007acc;
  }
  
  .project-item.active {
    background-color: #1a3a5a;
  }
  
  .project-name {
    color: #e0e0e0;
  }
  
  .editor-btn {
    background-color: #333;
    border-color: #555;
    color: #e0e0e0;
  }
  
  .editor-btn:hover {
    background-color: #1a3a5a;
  }
}
</style>