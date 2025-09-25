# Qwen Code 项目上下文

## 项目概述

这是一个使用 Vue 3 和 Vite 构建的 uTools 插件项目。该插件旨在通过管理分散的项目目录并自动检测已安装的代码编辑器，帮助用户快速打开本地项目。

### 项目目的
主要目标是创建一个 uTools 插件，允许用户：
1. 添加和管理多个项目文件夹
2. 自动识别这些文件夹中的项目
3. 检测系统上安装的代码编辑器
4. 通过 uTools 使用选定的编辑器打开项目

### 使用的技术
- **Vue 3**: 具有组合式 API 的前端框架
- **Vite**: 构建工具和开发服务器
- **uTools API**: 与 uTools 平台集成的插件
- **Element Plus**: UI 组件库
- **v3-elp-ui**: 额外的 UI 组件
- **JavaScript/TypeScript**: 主要编程语言
- **SASS**: 用于样式的 CSS 预处理器

## Project Structure

```
opencode/
├── public/
│   ├── plugin.json          # uTools 插件配置
│   ├── preload/
│   │   ├── services.js      # 文件操作的 Node.js 服务
│   │   └── tools/
│   │       ├── setCodeDir.js # 代码目录管理函数
│   │       ├── setIde.js     # 具有检测和存储功能的IDE管理函数
│   │       └── uuid.js       # UUID生成工具
│   └── logo.png             # 插件logo
├── src/
│   ├── main.js              # 应用入口
│   ├── main.css             # 全局样式
│   ├── App.vue              # 主Vue组件
│   ├── setCodeDir/
│   │   └── index.vue        # 项目目录管理组件
│   └── setIde/
│       └── index.vue        # 编辑器管理组件
├── index.html               # HTML入口
├── vite.config.js           # Vite配置
└── package.json             # 项目依赖和脚本
```

## Key Configuration Files

### plugin.json
位于 `public/plugin.json`，此文件配置 uTools 插件：
- 主入口点：`index.html`
- 预加载脚本：`preload/services.js`
- 功能：定义 "setCodeDir" 和 "setIde" 功能
- 开发模式：在 `http://localhost:5173` 上运行

### Vite 配置
位于 `vite.config.js`，为 Vue 插件配置，使用 `base: './'` 以支持相对路径。

## 开发命令

```bash
# 开发
npm run dev     # 启动 Vite 开发服务器

# 构建
npm run build   # 使用 Vite 构建项目
```

## Current Implementation Status

### Completed Features
1. 基础uTools插件结构
2. 使用 `window.utools.showOpenDialog` 的目录选择功能
3. 通过预加载服务进行文件系统操作
4. Vue 3 + Vite 开发设置
5. 基于 `.git` 或 `src` 目录的项目检测
6. 使用 `utools.dbStorage` 进行项目和IDE信息的数据库存储
7. 使用Element Plus的项目目录管理UI组件
8. 在Windows、macOS和Linux上自动检测已安装的代码编辑器
9. 编辑器管理，支持添加、编辑、删除和设置默认编辑器
10. 与uTools搜索功能集成，快速访问项目

### Current Components
- **App.vue**: 主应用组件，处理插件进入/退出事件
- **setCodeDir/index.vue**: 用于选择和读取目录的组件，具有添加、编辑、删除项目功能
- **setIde/index.vue**: 编辑器管理组件，具有检测、添加和默认选择功能
- **preload/services.js**: 用于文件系统操作的Node.js服务
- **preload/tools/setCodeDir.js**: 管理代码目录的函数，包含读取、存储和更新
- **preload/tools/setIde.js**: 管理IDE的函数，包含检测、存储和默认选择
- **preload/tools/uuid.js**: 生成UUID的工具

## 开发规范

1. **Vue 3 组合式 API**: 在 Vue 组件中使用 TypeScript 的 `setup` 语法
2. **uTools 集成**: 使用 `window.utools` API 实现插件功能
3. **Node.js 预加载**: 文件操作在预加载脚本中使用 CommonJS 处理
4. **CSS 样式**: 使用作用域 SASS/SCSS 进行组件样式设置
5. **Element Plus UI**: 使用 Element Plus 组件作为 UI 元素
6. **数据库存储**: 使用 `utools.dbStorage` 进行持久数据存储

## Next Development Steps

基于当前实现和需求，下一步包括：
1. ~实现已安装代码编辑器的自动检测（已完成）~
2. 增强项目识别逻辑以支持更多项目类型
3. ~向项目添加编辑器选择功能（已完成）~
4. 实现项目搜索和过滤功能
5. ~添加自定义编辑器管理功能（已完成）~
6. ~与uTools搜索功能集成（已完成）~
7. ~添加使用选定编辑器打开项目的能力（已完成）~

## 需求总结

插件应该：
1. 允许添加多个项目文件夹
2. 自动识别添加的文件夹中的项目（当前基于 .git 或 src 文件夹检测）
3. 检测已安装的编辑器并允许自定义编辑器管理
4. 与 uTools 搜索集成（`opencode` 关键词）
5. 显示编辑器列表，优先显示默认编辑器
6. 使用选定的编辑器打开项目

## 参考插件

1. https://github.com/mohuishou/utools
2. https://github.com/cheetah-extension/cheetah-for-utools