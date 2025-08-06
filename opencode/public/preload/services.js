const fs = require('node:fs')
const path = require('node:path')
const { exec, spawn } = require('node:child_process')
const os = require('node:os')

// 项目扫描器
class ProjectScanner {
  constructor() {
    this.supportedFiles = [
      'package.json',
      'Cargo.toml',
      'go.mod',
      'pom.xml',
      'build.gradle',
      'CMakeLists.txt',
      'Makefile',
      'requirements.txt',
      'setup.py',
      'pyproject.toml',
      'Gemfile',
      'composer.json',
      'Dockerfile'
    ];
    this.ignoredDirs = [
      'node_modules',
      '.git',
      'dist',
      'build',
      'target',
      '.next',
      '.nuxt',
      '__pycache__',
      '.venv',
      'venv'
    ];
  }

  scanDirectory(dirPath, maxDepth = 3) {
    const projects = [];
    
    try {
      const stat = fs.statSync(dirPath);
      if (!stat.isDirectory()) {
        return projects;
      }

      this.scanRecursive(dirPath, projects, maxDepth, 0);
    } catch (error) {
      console.error('扫描目录失败:', error);
    }

    return projects;
  }

  scanRecursive(currentPath, projects, maxDepth, currentDepth) {
    if (currentDepth >= maxDepth) return;

    try {
      const items = fs.readdirSync(currentPath);
      
      for (const item of items) {
        if (this.ignoredDirs.includes(item)) continue;

        const fullPath = path.join(currentPath, item);
        
        try {
          const stat = fs.statSync(fullPath);
          
          if (stat.isDirectory()) {
            // 检查是否是项目目录
            const projectType = this.detectProjectType(fullPath);
            if (projectType) {
              projects.push({
                name: item,
                path: fullPath,
                type: projectType,
                lastModified: stat.mtime
              });
            }
            
            // 继续递归扫描子目录
            this.scanRecursive(fullPath, projects, maxDepth, currentDepth + 1);
          }
        } catch (error) {
          console.warn('访问文件失败:', fullPath, error);
        }
      }
    } catch (error) {
      console.error('读取目录失败:', currentPath, error);
    }
  }

  detectProjectType(dirPath) {
    for (const file of this.supportedFiles) {
      const filePath = path.join(dirPath, file);
      if (fs.existsSync(filePath)) {
        return this.getProjectTypeFromFile(file);
      }
    }
    return null;
  }

  getProjectTypeFromFile(fileName) {
    const typeMap = {
      'package.json': 'Node.js',
      'Cargo.toml': 'Rust',
      'go.mod': 'Go',
      'pom.xml': 'Java/Maven',
      'build.gradle': 'Java/Gradle',
      'CMakeLists.txt': 'C/C++',
      'Makefile': 'C/C++',
      'requirements.txt': 'Python',
      'setup.py': 'Python',
      'pyproject.toml': 'Python',
      'Gemfile': 'Ruby',
      'composer.json': 'PHP',
      'Dockerfile': 'Docker'
    };
    return typeMap[fileName] || 'Unknown';
  }
}

// 编辑器检测器
class EditorDetector {
  constructor() {
    this.editors = [];
    this.detectEditors();
  }

  detectEditors() {
    const platform = os.platform();
    const homeDir = os.homedir();

    const editorPaths = {
      win32: [
        'C:\\Program Files\\Microsoft VS Code\\Code.exe',
        path.join(homeDir, 'AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe'),
        'C:\\Program Files\\JetBrains\\WebStorm\\bin\\webstorm64.exe',
        'C:\\Program Files\\Sublime Text\\sublime_text.exe'
      ],
      darwin: [
        '/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code',
        '/Applications/WebStorm.app/Contents/MacOS/webstorm',
        '/Applications/Sublime Text.app/Contents/SharedSupport/bin/subl'
      ],
      linux: [
        '/usr/bin/code',
        '/usr/local/bin/code',
        '/opt/webstorm/bin/webstorm.sh',
        '/usr/bin/subl'
      ]
    };

    const paths = editorPaths[platform] || editorPaths.linux;
    
    this.editors = paths.map(editorPath => {
      if (fs.existsSync(editorPath)) {
        const name = editorPath.includes('Code') ? 'VS Code' : 
                    editorPath.includes('WebStorm') ? 'WebStorm' : 
                    editorPath.includes('Sublime') ? 'Sublime Text' : 'Unknown';
        return {
          name,
          path: editorPath,
          icon: this.getEditorIcon(name)
        };
      }
      return null;
    }).filter(Boolean);

    // 添加默认编辑器
    if (this.editors.length === 0) {
      this.editors = [
        { name: 'VS Code', path: 'code', icon: '📊' },
        { name: 'WebStorm', path: 'webstorm', icon: '🟦' },
        { name: 'Sublime Text', path: 'subl', icon: '🟧' }
      ];
    }
  }

  getEditorIcon(name) {
    const icons = {
      'VS Code': '📊',
      'WebStorm': '🟦',
      'Sublime Text': '🟧',
      'Atom': '🟩',
      'IntelliJ IDEA': '🟨'
    };
    return icons[name] || '💻';
  }

  getAvailableEditors() {
    return this.editors;
  }
}

// 初始化扫描器和检测器
const projectScanner = new ProjectScanner();
const editorDetector = new EditorDetector();

// 获取用户数据目录
const getUserDataPath = () => {
  return path.join(os.homedir(), '.opencode')
}

// 确保用户数据目录存在
const ensureUserDataDir = () => {
  const userDataPath = getUserDataPath()
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true })
  }
  return userDataPath
}

// 获取配置文件路径
const getConfigPath = (filename) => {
  const userDataPath = ensureUserDataDir()
  return path.join(userDataPath, filename)
}

// 读取配置文件
const readConfig = (filename, defaultValue = {}) => {
  try {
    const configPath = getConfigPath(filename)
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, 'utf8')
      return JSON.parse(content)
    }
  } catch (error) {
    console.error(`读取配置文件失败: ${filename}`, error)
  }
  return defaultValue
}

// 写入配置文件
const writeConfig = (filename, data) => {
  try {
    const configPath = getConfigPath(filename)
    fs.writeFileSync(configPath, JSON.stringify(data, null, 2), 'utf8')
    return true
  } catch (error) {
    console.error(`写入配置文件失败: ${filename}`, error)
    return false
  }
}

// 扫描项目（支持多层目录）
const scanProjects = async (directories, maxDepth = 3) => {
  const projects = []
  
  // 递归扫描目录
  const scanDirectory = (dir, currentDepth = 0) => {
    if (currentDepth > maxDepth) return
    
    try {
      if (!fs.existsSync(dir)) return
      
      const items = fs.readdirSync(dir)
      
      for (const item of items) {
        // 跳过隐藏文件和系统文件
        if (item.startsWith('.') || item === 'node_modules' || item === '__pycache__' || 
            item.endsWith('.tmp') || item.endsWith('.log') || item === 'DumpStack.log.tmp') {
          continue
        }
        
        const itemPath = path.join(dir, item)
        
        try {
          const stat = fs.statSync(itemPath)
          
          if (stat.isDirectory()) {
            // 检查是否是项目目录
            const projectType = detectProjectType(itemPath)
            if (projectType) {
              projects.push({
                name: item,
                path: itemPath,
                type: projectType,
                lastModified: stat.mtime
              })
            } else if (currentDepth < maxDepth) {
              // 如果不是项目目录，继续递归扫描
              scanDirectory(itemPath, currentDepth + 1)
            }
          }
        } catch (statError) {
          // 跳过无法访问的文件/目录
          console.warn(`跳过无法访问的项目: ${itemPath}`, statError.message)
          continue
        }
      }
    } catch (error) {
      console.error(`扫描目录失败: ${dir}`, error.message)
    }
  }
  
  // 扫描所有指定目录
  for (const dir of directories) {
    scanDirectory(dir, 0)
  }
  
  return projects.sort((a, b) => b.lastModified - a.lastModified)
}

// 检测项目类型
const detectProjectType = (projectPath) => {
  const files = {
    'package.json': 'Node.js',
    'Cargo.toml': 'Rust',
    'go.mod': 'Go',
    'requirements.txt': 'Python',
    'pom.xml': 'Java',
    'build.gradle': 'Java',
    'composer.json': 'PHP',
    'Gemfile': 'Ruby',
    '.csproj': 'C#',
    'CMakeLists.txt': 'C++',
    'Dockerfile': 'Docker'
  }
  
  try {
    const items = fs.readdirSync(projectPath)
    
    for (const [file, type] of Object.entries(files)) {
      if (file.startsWith('.')) {
        // 检查扩展名
        const found = items.find(item => item.endsWith(file))
        if (found) return type
      } else {
        // 检查完整文件名
        if (items.includes(file)) return type
      }
    }
    
    // 检查是否包含源代码文件
    const hasSourceFiles = items.some(item => {
      const ext = path.extname(item).toLowerCase()
      return ['.js', '.ts', '.vue', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.cs', '.php', '.rb', '.go', '.rs'].includes(ext)
    })
    
    return hasSourceFiles ? 'Code' : null
  } catch (error) {
    // 如果无法读取目录，返回null
    return null
  }
}

// 检测已安装的编辑器
const detectInstalledEditors = () => {
  const editors = []
  const platform = process.platform
  
  const editorConfigs = {
    'Visual Studio Code': {
      windows: [
        'C:\\Users\\%USERNAME%\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe',
        'C:\\Program Files\\Microsoft VS Code\\Code.exe',
        'C:\\Program Files (x86)\\Microsoft VS Code\\Code.exe'
      ],
      mac: ['/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code'],
      linux: ['/usr/bin/code', '/snap/bin/code']
    },
    'WebStorm': {
      windows: [
        'C:\\Users\\%USERNAME%\\AppData\\Local\\JetBrains\\Toolbox\\apps\\WebStorm\\ch-0\\*\\bin\\webstorm64.exe',
        'C:\\Program Files\\JetBrains\\WebStorm *\\bin\\webstorm64.exe'
      ],
      mac: ['/Applications/WebStorm.app/Contents/MacOS/webstorm'],
      linux: ['/opt/webstorm/bin/webstorm.sh']
    },
    'IntelliJ IDEA': {
      windows: [
        'C:\\Users\\%USERNAME%\\AppData\\Local\\JetBrains\\Toolbox\\apps\\IDEA-U\\ch-0\\*\\bin\\idea64.exe',
        'C:\\Program Files\\JetBrains\\IntelliJ IDEA *\\bin\\idea64.exe'
      ],
      mac: ['/Applications/IntelliJ IDEA.app/Contents/MacOS/idea'],
      linux: ['/opt/idea/bin/idea.sh']
    },
    'Sublime Text': {
      windows: [
        'C:\\Program Files\\Sublime Text\\sublime_text.exe',
        'C:\\Program Files (x86)\\Sublime Text\\sublime_text.exe'
      ],
      mac: ['/Applications/Sublime Text.app/Contents/SharedSupport/bin/subl'],
      linux: ['/usr/bin/subl', '/opt/sublime_text/sublime_text']
    },
    'Atom': {
      windows: [
        'C:\\Users\\%USERNAME%\\AppData\\Local\\atom\\atom.exe'
      ],
      mac: ['/Applications/Atom.app/Contents/Resources/app/atom.sh'],
      linux: ['/usr/bin/atom']
    }
  }
  
  const platformKey = platform === 'win32' ? 'windows' : platform === 'darwin' ? 'mac' : 'linux'
  
  for (const [name, config] of Object.entries(editorConfigs)) {
    const paths = config[platformKey] || []
    
    for (let editorPath of paths) {
      // 处理环境变量
      if (platform === 'win32') {
        editorPath = editorPath.replace('%USERNAME%', os.userInfo().username)
      }
      
      // 处理通配符路径
      if (editorPath.includes('*')) {
        try {
          const dir = path.dirname(editorPath)
          const pattern = path.basename(editorPath)
          
          if (fs.existsSync(dir)) {
            const files = fs.readdirSync(dir)
            const matchedFiles = files.filter(file => {
              const regex = new RegExp(pattern.replace(/\*/g, '.*'))
              return regex.test(file)
            })
            
            for (const file of matchedFiles) {
              const fullPath = path.join(dir, file)
              if (fs.existsSync(fullPath)) {
                editors.push({
                  name,
                  path: fullPath,
                  command: fullPath,
                  icon: getEditorIcon(name)
                })
                break
              }
            }
          }
        } catch (error) {
          console.error(`检测编辑器路径失败: ${editorPath}`, error)
        }
      } else {
        // 直接路径检查
        if (fs.existsSync(editorPath)) {
          editors.push({
            name,
            path: editorPath,
            command: editorPath,
            icon: getEditorIcon(name)
          })
          break
        }
      }
    }
  }
  
  return editors
}

// 获取编辑器图标
const getEditorIcon = (editorName) => {
  const icons = {
    'Visual Studio Code': '🆚',
    'WebStorm': '🌊',
    'IntelliJ IDEA': '💡',
    'Sublime Text': '📝',
    'Atom': '⚛️'
  }
  return icons[editorName] || '📝'
}

// 打开项目
const openProject = async (projectPath, editorPath) => {
  try {
    const { spawn } = require('child_process')
    
    // 根据编辑器类型调整命令参数
    let args = [projectPath]
    
    if (editorPath.includes('Code.exe') || editorPath.includes('code')) {
      // VS Code
      args = [projectPath, '--new-window']
    } else if (editorPath.includes('webstorm') || editorPath.includes('WebStorm')) {
      // WebStorm
      args = [projectPath]
    } else if (editorPath.includes('idea') || editorPath.includes('IntelliJ')) {
      // IntelliJ IDEA
      args = [projectPath]
    }
    
    const child = spawn(editorPath, args, {
      detached: true,
      stdio: 'ignore'
    })
    
    child.unref()
    return { success: true }
  } catch (error) {
    console.error('打开项目失败:', error)
    return { success: false, error: error.message }
  }
}

// 选择目录
const selectDirectory = async () => {
  try {
    const result = await utools.showOpenDialog({
      properties: ['openDirectory'],
      title: '选择项目目录'
    })
    
    console.log('utools.showOpenDialog 返回结果:', result)
    
    // 兼容不同版本的 uTools API 返回格式
    // 格式1: { canceled: boolean, filePaths: string[] }
    // 格式2: string[] (直接返回路径数组)
    
    if (Array.isArray(result)) {
      // 直接返回路径数组的情况
      if (result.length > 0) {
        return { success: true, path: result[0] }
      }
      return { success: false, error: '未选择目录' }
    } else if (result && typeof result === 'object') {
      // 返回对象的情况
      if (!result.canceled && result.filePaths && result.filePaths.length > 0) {
        return { success: true, path: result.filePaths[0] }
      }
      return { success: false, error: result.canceled ? '用户取消了选择' : '未选择目录' }
    }
    
    return { success: false, error: '未选择目录' }
  } catch (error) {
    console.error('选择目录失败:', error)
    return { success: false, error: error.message }
  }
}

// 选择文件
const selectFile = async (filters = []) => {
  try {
    const result = await utools.showOpenDialog({
      properties: ['openFile'],
      title: '选择文件',
      filters: filters.length > 0 ? filters : [
        { name: '可执行文件', extensions: ['exe', 'app', 'sh'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    })
    
    console.log('selectFile utools.showOpenDialog 返回结果:', result)
    
    // 兼容不同版本的 uTools API 返回格式
    // 格式1: { canceled: boolean, filePaths: string[] }
    // 格式2: string[] (直接返回路径数组)
    
    if (Array.isArray(result)) {
      // 直接返回路径数组的情况
      if (result.length > 0) {
        return { success: true, path: result[0] }
      }
      return { success: false, error: '未选择文件' }
    } else if (result && typeof result === 'object') {
      // 返回对象的情况
      if (!result.canceled && result.filePaths && result.filePaths.length > 0) {
        return { success: true, path: result.filePaths[0] }
      }
      return { success: false, error: result.canceled ? '用户取消了选择' : '未选择文件' }
    }
    
    return { success: false, error: '未选择文件' }
  } catch (error) {
    console.error('选择文件失败:', error)
    return { success: false, error: error.message }
  }
}

// 通过 window 对象向渲染进程注入 nodejs 能力
window.services = {
  // 读文件
  readFile (file) {
    return fs.readFileSync(file, { encoding: 'utf-8' })
  },
  // 文本写入到下载目录
  writeTextFile (text) {
    const filePath = path.join(window.utools.getPath('downloads'), Date.now().toString() + '.txt')
    fs.writeFileSync(filePath, text, { encoding: 'utf-8' })
    return filePath
  },
  // 图片写入到下载目录
  writeImageFile (base64Url) {
    const matchs = /^data:image\/([a-z]{1,20});base64,/i.exec(base64Url)
    if (!matchs) return
    const filePath = path.join(window.utools.getPath('downloads'), Date.now().toString() + '.' + matchs[1])
    fs.writeFileSync(filePath, base64Url.substring(matchs[0].length), { encoding: 'base64' })
    return filePath
  },
  
  // 项目相关
  scanProjects,
  openProject,
  selectDirectory,
  
  // 编辑器相关
  detectInstalledEditors,
  selectFile,
  
  // 配置相关
  readConfig,
  writeConfig,
  
  // 工具函数
  getUserDataPath,
  getConfigPath,
  
  // 获取常用目录
  getCommonDirectories: () => {
    const homeDir = os.homedir();
    const platform = os.platform();
    
    const commonDirs = [
      { name: '桌面', path: path.join(homeDir, 'Desktop') },
      { name: '文档', path: path.join(homeDir, 'Documents') },
      { name: '用户目录', path: homeDir }
    ];
    
    if (platform === 'win32') {
      commonDirs.push(
        { name: 'C盘', path: 'C:\\' },
        { name: 'D盘', path: 'D:\\' }
      );
    }
    
    return commonDirs.filter(dir => fs.existsSync(dir.path));
  }
}
