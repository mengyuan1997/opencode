<template>
  <div class="settings">
    <div class="header">
      <h2>设置</h2>
      <div class="tabs">
        <button 
          @click="activeTab = 'folders'" 
          :class="{ active: activeTab === 'folders' }"
          class="tab-btn"
        >
          文件夹管理
        </button>
        <button 
          @click="activeTab = 'editors'" 
          :class="{ active: activeTab === 'editors' }"
          class="tab-btn"
        >
          编辑器管理
        </button>
        <button 
          @click="activeTab = 'system'" 
          :class="{ active: activeTab === 'system' }"
          class="tab-btn"
        >
          系统设置
        </button>
      </div>
    </div>

    <!-- 文件夹管理 -->
    <div v-if="activeTab === 'folders'" class="tab-content">
      <div class="section-header">
        <h3>项目文件夹</h3>
        <button @click="addFolder" class="btn-primary">添加文件夹</button>
      </div>
      
      <div class="folder-list">
        <div 
          v-for="folder in folders" 
          :key="folder.id"
          class="folder-item"
        >
          <div class="folder-info">
            <div class="folder-name">{{ folder.name }}</div>
            <div class="folder-path">{{ folder.path }}</div>
            <div class="folder-status">
              <span :class="{ enabled: folder.enabled, disabled: !folder.enabled }">
                {{ folder.enabled ? '已启用' : '已禁用' }}
              </span>
              <span class="last-scan">上次扫描: {{ formatTime(folder.lastScan) }}</span>
            </div>
          </div>
          <div class="folder-actions">
            <button @click="toggleFolder(folder)" class="btn-toggle">
              {{ folder.enabled ? '禁用' : '启用' }}
            </button>
            <button @click="editFolder(folder)" class="btn-edit">编辑</button>
            <button @click="removeFolder(folder)" class="btn-remove">删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑器管理 -->
    <div v-if="activeTab === 'editors'" class="tab-content">
      <div class="section-header">
        <h3>代码编辑器</h3>
        <button @click="addEditor" class="btn-primary">添加编辑器</button>
      </div>
      
      <div class="editor-list">
        <div 
          v-for="editor in editors" 
          :key="editor.id"
          class="editor-item"
          :class="{ default: editor.isDefault }"
        >
          <div class="editor-info">
            <div class="editor-header">
              <span class="editor-icon">{{ editor.icon }}</span>
              <div class="editor-name">{{ editor.name }}</div>
              <span v-if="editor.isDefault" class="default-badge">默认</span>
            </div>
            <div class="editor-command">{{ editor.command }}</div>
            <div class="editor-status">
              <span :class="{ enabled: editor.enabled, disabled: !editor.enabled }">
                {{ editor.enabled ? '已启用' : '已禁用' }}
              </span>
            </div>
          </div>
          <div class="editor-actions">
            <button 
              @click="setDefaultEditor(editor)" 
              class="btn-default"
              :disabled="editor.isDefault"
            >
              设为默认
            </button>
            <button @click="toggleEditor(editor)" class="btn-toggle">
              {{ editor.enabled ? '禁用' : '启用' }}
            </button>
            <button @click="editEditor(editor)" class="btn-edit">编辑</button>
            <button @click="removeEditor(editor)" class="btn-remove">删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 系统设置 -->
    <div v-if="activeTab === 'system'" class="tab-content">
      <div class="section-header">
        <h3>系统设置</h3>
      </div>
      
      <div class="system-settings">
        <div class="setting-item">
          <label>扫描深度</label>
          <select v-model="systemSettings.scanDepth">
            <option value="1">1层</option>
            <option value="2">2层</option>
            <option value="3">3层</option>
            <option value="4">4层</option>
            <option value="5">5层</option>
          </select>
        </div>
        
        <div class="setting-item">
          <label>
            <input 
              type="checkbox" 
              v-model="systemSettings.autoRefresh"
            >
            自动刷新项目列表
          </label>
        </div>
        
        <div class="setting-item">
          <label>缓存过期时间（分钟）</label>
          <input 
            type="number" 
            v-model="systemSettings.cacheExpiry"
            min="1"
            max="1440"
          >
        </div>
        
        <div class="setting-actions">
          <button @click="saveSystemSettings" class="btn-primary">保存设置</button>
          <button @click="resetSettings" class="btn-secondary">重置为默认</button>
          <button @click="exportConfig" class="btn-secondary">导出配置</button>
          <button @click="importConfig" class="btn-secondary">导入配置</button>
        </div>
      </div>
    </div>

    <!-- 编辑器编辑弹窗 -->
    <div v-if="showEditorDialog" class="dialog-overlay" @click="closeEditorDialog">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h3>{{ editingEditor.id ? '编辑编辑器' : '添加编辑器' }}</h3>
          <button @click="closeEditorDialog" class="close-btn">×</button>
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
              <button @click="selectEditorPath" class="btn-browse">浏览</button>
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
          
          <div class="form-item">
            <label>
              <input 
                type="checkbox" 
                v-model="editingEditor.enabled"
              >
              启用此编辑器
            </label>
          </div>
          
          <div class="form-item">
            <label>
              <input 
                type="checkbox" 
                v-model="editingEditor.isDefault"
              >
              设为默认编辑器
            </label>
          </div>
        </div>
        
        <div class="dialog-actions">
          <button @click="saveEditor" class="btn-primary">保存</button>
          <button @click="closeEditorDialog" class="btn-secondary">取消</button>
        </div>
      </div>
    </div>

    <!-- 文件夹编辑弹窗 -->
    <div v-if="showFolderDialog" class="dialog-overlay" @click="closeFolderDialog">
      <div class="dialog" @click.stop>
        <div class="dialog-header">
          <h3>{{ editingFolder.id ? '编辑文件夹' : '添加文件夹' }}</h3>
          <button @click="closeFolderDialog" class="close-btn">×</button>
        </div>
        
        <div class="dialog-content">
          <div class="form-item">
            <label>文件夹名称</label>
            <input 
              type="text" 
              v-model="editingFolder.name"
              placeholder="例如: 工作项目"
            >
          </div>
          
          <div class="form-item">
            <label>文件夹路径</label>
            <div class="path-input">
              <input 
                type="text" 
                v-model="editingFolder.path"
                placeholder="选择或输入文件夹路径"
                readonly
              >
              <button @click="selectFolderPath" class="btn-browse">浏览</button>
            </div>
          </div>
          
          <div class="form-item">
            <label>
              <input 
                type="checkbox" 
                v-model="editingFolder.enabled"
              >
              启用此文件夹
            </label>
          </div>
        </div>
        
        <div class="dialog-actions">
          <button @click="saveFolder" class="btn-primary">保存</button>
          <button @click="closeFolderDialog" class="btn-secondary">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  enterAction: {
    type: Object,
    required: true
  }
})

// 响应式数据
const activeTab = ref('folders')
const folders = ref([])
const editors = ref([])
const systemSettings = ref({
  scanDepth: 3,
  autoRefresh: true,
  cacheExpiry: 60
})

// 编辑器对话框
const showEditorDialog = ref(false)
const editingEditor = ref({
  id: null,
  name: '',
  command: '',
  icon: '',
  enabled: true,
  isDefault: false
})

// 文件夹对话框
const showFolderDialog = ref(false)
const editingFolder = ref({
  id: null,
  name: '',
  path: '',
  enabled: true
})

// 格式化时间
const formatTime = (date) => {
  if (!date) return '从未扫描'
  return new Date(date).toLocaleString('zh-CN')
}

// 文件夹管理
const addFolder = () => {
  editingFolder.value = {
    id: null,
    name: '',
    path: '',
    enabled: true
  }
  showFolderDialog.value = true
}

const editFolder = (folder) => {
  editingFolder.value = { ...folder }
  showFolderDialog.value = true
}

const removeFolder = (folder) => {
  if (confirm(`确定要删除文件夹 "${folder.name}" 吗？`)) {
    const index = folders.value.findIndex(f => f.id === folder.id)
    if (index > -1) {
      folders.value.splice(index, 1)
      saveConfig()
    }
  }
}

const toggleFolder = (folder) => {
  folder.enabled = !folder.enabled
  saveConfig()
}

const selectFolderPath = async () => {
  try {
    const result = await window.services.selectDirectory()
    console.log('selectFolderPath 返回结果:', result)
    if (result && result.success && result.path) {
      editingFolder.value.path = result.path
      if (!editingFolder.value.name) {
        const pathParts = result.path.split(/[/\\]/)
        editingFolder.value.name = pathParts[pathParts.length - 1] || '新文件夹'
      }
    } else {
      console.log('文件夹选择失败:', result?.error || '未知错误')
    }
  } catch (error) {
    console.error('选择文件夹失败:', error)
  }
}

const saveFolder = () => {
  if (!editingFolder.value.name || !editingFolder.value.path) {
    alert('请填写完整的文件夹信息')
    return
  }

  if (editingFolder.value.id) {
    // 编辑现有文件夹
    const index = folders.value.findIndex(f => f.id === editingFolder.value.id)
    if (index > -1) {
      folders.value[index] = { ...editingFolder.value }
    }
  } else {
    // 添加新文件夹
    const newFolder = {
      ...editingFolder.value,
      id: Date.now().toString(),
      lastScan: null
    }
    folders.value.push(newFolder)
  }

  saveConfig()
  closeFolderDialog()
}

const closeFolderDialog = () => {
  showFolderDialog.value = false
  editingFolder.value = {
    id: null,
    name: '',
    path: '',
    enabled: true
  }
}

// 编辑器管理
const addEditor = () => {
  editingEditor.value = {
    id: null,
    name: '',
    command: '',
    icon: '📝',
    enabled: true,
    isDefault: false
  }
  showEditorDialog.value = true
}

const editEditor = (editor) => {
  editingEditor.value = { ...editor }
  showEditorDialog.value = true
}

const removeEditor = (editor) => {
  if (confirm(`确定要删除编辑器 "${editor.name}" 吗？`)) {
    const index = editors.value.findIndex(e => e.id === editor.id)
    if (index > -1) {
      editors.value.splice(index, 1)
      saveConfig()
    }
  }
}

const toggleEditor = (editor) => {
  editor.enabled = !editor.enabled
  saveConfig()
}

const setDefaultEditor = (editor) => {
  // 取消其他编辑器的默认状态
  editors.value.forEach(e => {
    e.isDefault = false
  })
  // 设置当前编辑器为默认
  editor.isDefault = true
  saveConfig()
}

const selectEditorPath = async () => {
  try {
    const result = await window.services.selectFile([
      { name: '可执行文件', extensions: ['exe'] },
      { name: '应用程序', extensions: ['app'] },
      { name: '所有文件', extensions: ['*'] }
    ])
    console.log('selectEditorPath 返回结果:', result)
    if (result && result.success && result.path) {
      editingEditor.value.command = result.path
      // 如果没有设置名称，从文件路径中提取
      if (!editingEditor.value.name) {
        const pathParts = result.path.split(/[/\\]/)
        const fileName = pathParts[pathParts.length - 1]
        editingEditor.value.name = fileName.replace(/\.(exe|app)$/i, '')
      }
    } else {
      console.log('编辑器文件选择失败:', result?.error || '未知错误')
    }
  } catch (error) {
    console.error('选择编辑器文件失败:', error)
  }
}

const saveEditor = () => {
  if (!editingEditor.value.name || !editingEditor.value.command) {
    alert('请填写完整的编辑器信息')
    return
  }

  // 如果设为默认，取消其他编辑器的默认状态
  if (editingEditor.value.isDefault) {
    editors.value.forEach(e => {
      if (e.id !== editingEditor.value.id) {
        e.isDefault = false
      }
    })
  }

  if (editingEditor.value.id) {
    // 编辑现有编辑器
    const index = editors.value.findIndex(e => e.id === editingEditor.value.id)
    if (index > -1) {
      editors.value[index] = { ...editingEditor.value }
    }
  } else {
    // 添加新编辑器
    const newEditor = {
      ...editingEditor.value,
      id: Date.now().toString()
    }
    editors.value.push(newEditor)
  }

  saveConfig()
  closeEditorDialog()
}

const closeEditorDialog = () => {
  showEditorDialog.value = false
  editingEditor.value = {
    id: null,
    name: '',
    command: '',
    icon: '',
    enabled: true,
    isDefault: false
  }
}

// 系统设置
const saveSystemSettings = () => {
  saveConfig()
  alert('设置已保存')
}

const resetSettings = () => {
  if (confirm('确定要重置所有设置吗？此操作不可撤销。')) {
    systemSettings.value = {
      scanDepth: 3,
      autoRefresh: true,
      cacheExpiry: 60
    }
    saveConfig()
  }
}

const exportConfig = () => {
  const config = {
    version: '1.0.0',
    folders: folders.value,
    editors: editors.value,
    settings: systemSettings.value
  }
  
  const dataStr = JSON.stringify(config, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = 'opencode-config.json'
  link.click()
  
  URL.revokeObjectURL(url)
}

const importConfig = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const config = JSON.parse(e.target.result)
          if (config.folders) folders.value = config.folders
          if (config.editors) editors.value = config.editors
          if (config.settings) systemSettings.value = config.settings
          saveConfig()
          alert('配置导入成功')
        } catch (error) {
          alert('配置文件格式错误')
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

// 配置保存和加载
const saveConfig = () => {
  const config = {
    version: '1.0.0',
    folders: folders.value,
    editors: editors.value,
    settings: systemSettings.value
  }
  
  try {
    window.services.saveConfig(config)
  } catch (error) {
    console.error('保存配置失败:', error)
  }
}

const loadConfig = () => {
  try {
    const config = window.services.loadConfig()
    if (config) {
      if (config.folders) folders.value = config.folders
      if (config.editors) editors.value = config.editors
      if (config.settings) systemSettings.value = config.settings
    }
  } catch (error) {
    console.error('加载配置失败:', error)
  }
}

// 初始化
onMounted(() => {
  loadConfig()
  
  // 如果没有编辑器配置，添加默认编辑器
  if (editors.value.length === 0) {
    const defaultEditors = window.services.detectInstalledEditors()
    editors.value = defaultEditors.map((editor, index) => ({
      id: Date.now().toString() + index,
      name: editor.name,
      command: editor.command || `${editor.name.toLowerCase()} {path}`,
      icon: editor.icon,
      enabled: true,
      isDefault: index === 0
    }))
    saveConfig()
  }
})
</script>

<style scoped>
.settings {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.header {
  margin-bottom: 30px;
}

.header h2 {
  margin: 0 0 20px 0;
  color: #333;
}

.tabs {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
}

.tab-btn {
  padding: 10px 20px;
  border: none;
  background: none;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.tab-btn:hover {
  background-color: #f5f5f5;
}

.tab-btn.active {
  border-bottom-color: #007acc;
  color: #007acc;
}

.tab-content {
  padding: 20px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  color: #333;
}

.btn-primary, .btn-secondary, .btn-edit, .btn-remove, .btn-toggle, .btn-default, .btn-browse {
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

.btn-edit {
  background-color: #28a745;
  color: white;
}

.btn-edit:hover {
  background-color: #218838;
}

.btn-remove {
  background-color: #dc3545;
  color: white;
}

.btn-remove:hover {
  background-color: #c82333;
}

.btn-toggle {
  background-color: #6c757d;
  color: white;
}

.btn-toggle:hover {
  background-color: #5a6268;
}

.btn-default {
  background-color: #ffc107;
  color: #212529;
}

.btn-default:hover {
  background-color: #e0a800;
}

.btn-default:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-browse {
  background-color: #17a2b8;
  color: white;
}

.btn-browse:hover {
  background-color: #138496;
}

/* 文件夹列表 */
.folder-list, .editor-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.folder-item, .editor-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #fff;
}

.editor-item.default {
  border-color: #ffc107;
  background-color: #fff8e1;
}

.folder-info, .editor-info {
  flex: 1;
}

.folder-name, .editor-name {
  font-weight: bold;
  font-size: 16px;
  color: #333;
  margin-bottom: 5px;
}

.folder-path, .editor-command {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.folder-status, .editor-status {
  display: flex;
  gap: 15px;
  font-size: 12px;
}

.enabled {
  color: #28a745;
}

.disabled {
  color: #dc3545;
}

.last-scan {
  color: #999;
}

.folder-actions, .editor-actions {
  display: flex;
  gap: 8px;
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

.default-badge {
  background-color: #ffc107;
  color: #212529;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}

/* 系统设置 */
.system-settings {
  max-width: 500px;
}

.setting-item {
  margin-bottom: 20px;
}

.setting-item label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.setting-item input, .setting-item select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.setting-item input[type="checkbox"] {
  width: auto;
  margin-right: 8px;
}

.setting-actions {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

/* 对话框 */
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
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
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
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.close-btn:hover {
  color: #333;
}

.dialog-content {
  padding: 20px;
}

.form-item {
  margin-bottom: 20px;
}

.form-item label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.form-item input, .form-item select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-item input[type="checkbox"] {
  width: auto;
  margin-right: 8px;
}

.form-help {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
}

.path-input {
  display: flex;
  gap: 10px;
}

.path-input input {
  flex: 1;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #e0e0e0;
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .settings {
    color: #e0e0e0;
  }
  
  .header h2, .section-header h3 {
    color: #e0e0e0;
  }
  
  .tabs {
    border-bottom-color: #444;
  }
  
  .tab-btn:hover {
    background-color: #333;
  }
  
  .folder-item, .editor-item {
    background-color: #2a2a2a;
    border-color: #444;
  }
  
  .editor-item.default {
    background-color: #3a3a1a;
    border-color: #ffc107;
  }
  
  .folder-name, .editor-name {
    color: #e0e0e0;
  }
  
  .dialog {
    background-color: #2a2a2a;
  }
  
  .dialog-header {
    border-bottom-color: #444;
  }
  
  .dialog-actions {
    border-top-color: #444;
  }
  
  .form-item input, .form-item select {
    background-color: #333;
    border-color: #555;
    color: #e0e0e0;
  }
}
</style>