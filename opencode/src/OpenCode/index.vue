<template>
  <div class="opencode">
    <!-- 目录选择页面 -->
    <div v-if="showDirectorySelection" class="directory-selection">
      <div class="selection-header">
        <h2>选择项目目录</h2>
        <p>请选择包含您项目的根目录</p>
      </div>
      <div class="selection-content">
        <el-button @click="selectDirectory" type="primary" size="large" :icon="Folder">
          选择目录
        </el-button>
        <div class="selection-help">
          选择包含您项目的根目录，我们将自动扫描其中的项目
        </div>
      </div>
    </div>

    <!-- 编辑器设置页面 -->
    <div v-else-if="showEditorPage" class="editor-settings-page">
      <div class="page-header">
        <el-button @click="backToMain" :icon="ArrowLeft" type="info">返回</el-button>
        <h2>编辑器管理</h2>
        <el-button @click="addCustomEditor" type="primary" :icon="Plus">添加编辑器</el-button>
      </div>

      <div class="page-content">
        <div class="section">
          <h3>已检测到的编辑器</h3>
          <div class="editor-list">
            <div
              v-for="editor in allEditors"
              :key="editor.id || editor.name"
              class="editor-item"
              :class="{ default: editor.isDefault, disabled: !editor.enabled }"
            >
              <div class="editor-info">
                <div class="editor-header">
                  <span class="editor-icon">{{ editor.icon }}</span>
                  <div class="editor-name">{{ editor.name }}</div>
                  <span v-if="editor.isDefault" class="default-badge">默认</span>
                </div>
                <div class="editor-command">{{ editor.command || editor.path }}</div>
              </div>
              <div class="editor-actions">
                <el-button
                  @click="setDefaultEditor(editor)"
                  :disabled="editor.isDefault || !editor.enabled"
                  size="small"
                  type="success"
                >
                  设为默认
                </el-button>
                <el-button @click="toggleEditor(editor)" size="small" :type="editor.enabled ? 'warning' : 'info'">
                  {{ editor.enabled ? '禁用' : '启用' }}
                </el-button>
                <el-button
                  v-if="editor.isCustom"
                  @click="editCustomEditor(editor)"
                  size="small"
                  type="primary"
                  :icon="Edit"
                >
                  编辑
                </el-button>
                <el-button
                  v-if="editor.isCustom"
                  @click="removeCustomEditor(editor)"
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
          <el-button @click="showEditorSettings" type="success" :icon="Setting" title="编辑器设置">
            编辑器设置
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

    <!-- 编辑器设置弹窗 -->
    <div v-if="showEditorDialog" class="dialog-overlay" @click="closeEditorDialog">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h3>编辑器管理</h3>
          <el-button @click="closeEditorDialog" :icon="Close" type="danger" size="small" circle></el-button>
        </div>

        <div class="dialog-content">
          <div class="section-header">
            <h4>已检测到的编辑器</h4>
            <el-button @click="addCustomEditor" type="primary" :icon="Plus">添加编辑器</el-button>
          </div>

          <div class="editor-list">
            <div
              v-for="editor in allEditors"
              :key="editor.id || editor.name"
              class="editor-item"
              :class="{ default: editor.isDefault, disabled: !editor.enabled }"
            >
              <div class="editor-info">
                <div class="editor-header">
                  <span class="editor-icon">{{ editor.icon }}</span>
                  <div class="editor-name">{{ editor.name }}</div>
                  <span v-if="editor.isDefault" class="default-badge">默认</span>
                </div>
                <div class="editor-command">{{ editor.command || editor.path }}</div>
              </div>
              <div class="editor-actions">
                <button
                  @click="setDefaultEditor(editor)"
                  class="btn-default"
                  :disabled="editor.isDefault || !editor.enabled"
                >
                  设为默认
                </button>
                <button @click="toggleEditor(editor)" class="btn-toggle">
                  {{ editor.enabled ? '禁用' : '启用' }}
                </button>
                <button
                  v-if="editor.isCustom"
                  @click="editCustomEditor(editor)"
                  class="btn-edit"
                >
                  编辑
                </button>
                <button
                  v-if="editor.isCustom"
                  @click="removeCustomEditor(editor)"
                  class="btn-remove"
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑编辑器弹窗 -->
    <div v-if="showAddEditorDialog" class="dialog-overlay" @click="closeAddEditorDialog">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h3>{{ editingEditor.id ? '编辑编辑器' : '添加编辑器' }}</h3>
          <el-button @click="closeAddEditorDialog" :icon="Close" type="danger" size="small" circle></el-button>
        </div>

        <div class="dialog-content">
          <div class="form-item">
            <label>编辑器名称</label>
            <input
              type="text"
              v-model="editingEditor.name"
              placeholder="例如: Visual Studio Code"
            >
          </div>

          <div class="form-item">
            <label>启动命令</label>
            <div class="path-input">
              <input
                type="text"
                v-model="editingEditor.command"
                placeholder="例如: C:\\Users\\username\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe"
              >
              <el-button @click="selectEditorPath" type="info" :icon="Folder">浏览</el-button>
            </div>
            <div class="form-help">选择编辑器的可执行文件路径</div>
          </div>

          <div class="form-item">
            <label>图标</label>
            <input
              type="text"
              v-model="editingEditor.icon"
              placeholder="例如: 📝 或 VS"
            >
          </div>

          <div class="form-actions">
            <el-button @click="saveEditor" type="primary" :icon="Check">保存</el-button>
            <el-button @click="closeAddEditorDialog" type="default">取消</el-button>
          </div>
        </div>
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
const showAddEditorDialog = ref(false)
const editingEditor = ref({
  name: '',
  command: '',
  icon: '📝',
  enabled: true,
  isCustom: true
})

// 计算属性：合并系统检测和自定义编辑器
const allEditors = computed(() => {
  const systemEditors = availableEditors.value.map(editor => ({
    ...editor,
    enabled: editor.enabled !== false,
    isCustom: false
  }))

  const custom = customEditors.value.map(editor => ({
    ...editor,
    isCustom: true
  }))

  return [...systemEditors, ...custom]
})

// 格式化时间
const formatTime = (date) => {
  return new Date(date).toLocaleString('zh-CN')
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
      showDirectorySelection.value = false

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
    window.services.openProject(project.path, editor.command || editor.path)
    // 隐藏uTools主窗口
    window.utools.hideMainWindow()
  } catch (error) {
    console.error('打开项目失败:', error)
  }
}

// 显示编辑器设置
const showEditorSettings = () => {
  showEditorPage.value = true
}

// 返回主页面
const backToMain = () => {
  showEditorPage.value = false
}

// 添加自定义编辑器
const addCustomEditor = () => {
  editingEditor.value = {
    name: '',
    command: '',
    icon: '📝',
    enabled: true,
    isCustom: true
  }
  showAddEditorDialog.value = true
}

// 编辑自定义编辑器
const editCustomEditor = (editor) => {
  editingEditor.value = { ...editor }
  showAddEditorDialog.value = true
}

// 关闭添加编辑器对话框
const closeAddEditorDialog = () => {
  showAddEditorDialog.value = false
  editingEditor.value = {
    name: '',
    command: '',
    icon: '📝',
    enabled: true,
    isCustom: true
  }
}

// 选择编辑器路径
const selectEditorPath = async () => {
  try {
    const result = await window.services.selectFile()
    if (result && result.success && result.path) {
      editingEditor.value.command = result.path
    }
  } catch (error) {
    console.error('选择编辑器路径失败:', error)
  }
}

// 保存编辑器
const saveEditor = () => {
  if (!editingEditor.value.name || !editingEditor.value.command) {
    alert('请填写编辑器名称和启动命令')
    return
  }

  const config = window.services.readConfig('editors.json', { customEditors: [] })

  if (editingEditor.value.id) {
    // 编辑现有编辑器
    const index = config.customEditors.findIndex(e => e.id === editingEditor.value.id)
    if (index !== -1) {
      config.customEditors[index] = { ...editingEditor.value }
    }
  } else {
    // 添加新编辑器
    editingEditor.value.id = Date.now().toString()
    config.customEditors.push({ ...editingEditor.value })
  }

  window.services.writeConfig('editors.json', config)
  loadCustomEditors()
  closeAddEditorDialog()
}

// 设置默认编辑器
const setDefaultEditor = (editor) => {
  const config = window.services.readConfig('editors.json', { defaultEditor: null, customEditors: [] })
  config.defaultEditor = editor.id || editor.name
  window.services.writeConfig('editors.json', config)

  // 更新界面状态
  loadEditorSettings()
}

// 切换编辑器启用状态
const toggleEditor = (editor) => {
  if (editor.isCustom) {
    const config = window.services.readConfig('editors.json', { customEditors: [] })
    const index = config.customEditors.findIndex(e => e.id === editor.id)
    if (index !== -1) {
      config.customEditors[index].enabled = !config.customEditors[index].enabled
      window.services.writeConfig('editors.json', config)
      loadCustomEditors()
    }
  } else {
    // 系统编辑器的启用状态
    const config = window.services.readConfig('editors.json', { disabledEditors: [] })
    if (editor.enabled) {
      config.disabledEditors.push(editor.name)
    } else {
      config.disabledEditors = config.disabledEditors.filter(name => name !== editor.name)
    }
    window.services.writeConfig('editors.json', config)
    loadEditorSettings()
  }
}

// 删除自定义编辑器
const removeCustomEditor = (editor) => {
  if (confirm(`确定要删除编辑器 "${editor.name}" 吗？`)) {
    const config = window.services.readConfig('editors.json', { customEditors: [] })
    config.customEditors = config.customEditors.filter(e => e.id !== editor.id)
    window.services.writeConfig('editors.json', config)
    loadCustomEditors()
  }
}

// 加载自定义编辑器
const loadCustomEditors = () => {
  const config = window.services.readConfig('editors.json', { customEditors: [] })
  customEditors.value = config.customEditors || []
}

// 加载编辑器设置
const loadEditorSettings = () => {
  const config = window.services.readConfig('editors.json', { defaultEditor: null, disabledEditors: [] })

  // 更新系统编辑器状态
  availableEditors.value = availableEditors.value.map(editor => ({
    ...editor,
    enabled: !config.disabledEditors.includes(editor.name),
    isDefault: (config.defaultEditor === editor.name)
  }))

  // 更新自定义编辑器状态
  customEditors.value = customEditors.value.map(editor => ({
    ...editor,
    isDefault: (config.defaultEditor === editor.id)
  }))
}

// 初始化
onMounted(async () => {
  try {
    // 检查是否需要显示目录选择页面
    checkDirectorySelection()

    // 获取可用编辑器
    availableEditors.value = window.services.detectInstalledEditors()

    // 加载自定义编辑器
    loadCustomEditors()

    // 加载编辑器设置
    loadEditorSettings()

    // 获取常用目录配置
    const config = window.services.readConfig('folders.json', { folders: [], commonFolders: [] })
    commonDirectories.value = config.commonFolders || []

    // 如果有常用目录且不需要显示目录选择页面，默认扫描第一个
    if (commonDirectories.value.length > 0 && !showDirectorySelection.value) {
      await scanDirectory(commonDirectories.value[0].path)
    }
  } catch (error) {
    console.error('初始化失败:', error)
  }
})
</script>

<style scoped>
.editor-settings-page {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e0e0e0;
}

.page-header h2 {
  margin: 0;
  color: #333;
  font-size: 24px;
}

.btn-back {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #f8f8f8;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  color: #333;
}

.btn-back:hover {
  background-color: #e8e8e8;
  border-color: #ccc;
}

.page-content {
  margin-top: 20px;
}

.section {
  margin-bottom: 30px;
}

.section h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 18px;
  font-weight: 600;
}

.opencode {
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: white;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding: 25px 35px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.header h2 {
  margin: 0;
  color: white;
  font-size: 28px;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.actions {
  display: flex;
  gap: 15px;
}

.btn-primary, .btn-secondary {
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-primary:hover, .btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.btn-editor {
  background: linear-gradient(135deg, #28a745, #20c997);
  border: none;
}

.btn-editor:hover {
  background: linear-gradient(135deg, #20c997, #28a745);
}

.directory-selection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  margin: 20px 0;
}

.selection-header h2 {
  margin: 0 0 20px 0;
  color: white;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.selection-header p {
  margin: 0 0 30px 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  text-align: center;
}

.btn-large {
  padding: 15px 30px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
  margin-bottom: 30px;
}

.btn-large:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.selection-help {
  max-width: 400px;
}

.selection-help p {
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  line-height: 1.5;
  text-align: center;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background-color: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.dialog-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #333;
}

.dialog-content {
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h4 {
  margin: 0;
  color: #333;
  font-size: 16px;
}

.editor-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.editor-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  transition: all 0.2s;
}

.editor-item.default {
  border-color: #007acc;
  background-color: #f0f8ff;
}

.editor-item.disabled {
  opacity: 0.6;
}

.editor-info {
  flex: 1;
}

.editor-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 5px;
}

.editor-icon {
  font-size: 18px;
}

.editor-name {
  font-weight: bold;
  color: #333;
}

.default-badge {
  background-color: #007acc;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.editor-command {
  font-size: 13px;
  color: #666;
  margin-bottom: 5px;
  word-break: break-all;
}

.editor-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.btn-default, .btn-toggle, .btn-edit, .btn-remove {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-default:hover {
  border-color: #007acc;
  background-color: #f0f8ff;
}

.btn-default:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-secondary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

.btn-toggle:hover {
  border-color: #28a745;
  background-color: #f8fff9;
}

.btn-edit:hover {
  border-color: #ffc107;
  background-color: #fffdf0;
}

.btn-remove:hover {
  border-color: #dc3545;
  background-color: #fff5f5;
}

.form-item {
  margin-bottom: 20px;
}

.form-item label {
  display: block;
  margin-bottom: 5px;
  color: #333;
  font-weight: 500;
}

.form-item input[type="text"] {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.form-item input[type="text"]:focus {
  outline: none;
  border-color: #007acc;
  box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.1);
}

.path-input {
  display: flex;
  gap: 10px;
}

.path-input input {
  flex: 1;
}

.btn-browse {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #f8f8f8;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
}

.btn-browse:hover {
  background-color: #e8e8e8;
}

.form-help {
  margin-top: 5px;
  font-size: 12px;
  color: #666;
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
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
}

.scan-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin: 20px 0;
  padding: 15px 25px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.loading {
  color: white;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  padding: 40px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  margin: 40px 0;
}

.projects {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.project-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.project-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: rgba(102, 126, 234, 0.3);
}

.project-item.active {
  background: rgba(102, 126, 234, 0.1);
  border-color: rgba(102, 126, 234, 0.3);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.15);
}

.project-info {
  flex: 1;
}

.project-name {
  font-weight: 600;
  font-size: 18px;
  color: #2c3e50;
  margin-bottom: 6px;
}

.project-type {
  display: inline-block;
  padding: 4px 12px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.project-path {
  font-size: 14px;
  color: #5a6c7d;
  margin-bottom: 4px;
  font-family: 'Courier New', monospace;
}

.project-time {
  font-size: 12px;
  color: #8e9aaf;
  font-weight: 500;
}

.project-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.editor-btn {
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.95);
  border: 2px solid rgba(102, 126, 234, 0.8);
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a2e;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  min-height: 44px;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

.editor-btn:hover {
  background: rgba(102, 126, 234, 0.9);
  border-color: rgba(102, 126, 234, 1);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.3);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.editor-btn .editor-icon {
  font-size: 18px;
  line-height: 1;
  font-weight: bold;
}

.editor-btn .editor-text {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.3px;
}

.empty-state, .no-editors {
  text-align: center;
  padding: 60px 40px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  color: rgba(255, 255, 255, 0.8);
  margin: 40px 0;
}

.empty-state p, .no-editors p {
  margin: 10px 0;
  font-size: 16px;
  font-weight: 500;
}

.empty-state p:first-child, .no-editors p:first-child {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 15px;
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .opencode {
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    color: #e0e0e0;
  }

  .header {
    background: rgba(0, 0, 0, 0.2);
    border-color: rgba(255, 255, 255, 0.1);
  }

  .header h2 {
    color: #e0e0e0;
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.2);
    color: #e0e0e0;
  }

  .btn-secondary:hover {
    background: rgba(255, 255, 255, 0.2);
  }

  .dir-item {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .dir-item:hover {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.2);
  }

  .dir-name {
    color: #e0e0e0;
  }

  .project-item {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .project-item:hover {
    border-color: rgba(102, 126, 234, 0.5);
    background: rgba(102, 126, 234, 0.1);
  }

  .project-item.active {
    background: rgba(102, 126, 234, 0.2);
    border-color: rgba(102, 126, 234, 0.5);
  }

  .project-name {
    color: #e0e0e0;
  }

  .editor-btn {
  background: rgba(255, 255, 255, 0.95);
  border: 2px solid rgba(102, 126, 234, 0.8);
  color: #1a1a2e;
}

.editor-btn:hover {
  background: rgba(102, 126, 234, 0.9);
  border-color: rgba(102, 126, 234, 1);
  color: white;
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.3);
}

  .editor-btn .editor-text {
    color: #e0e0e0;
  }

  .empty-state, .no-editors {
    color: #b0b0b0;
  }

  .empty-state p, .no-editors p {
    color: #b0b0b0;
  }
}
</style>