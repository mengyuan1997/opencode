# Project Context for Qwen Code

## Project Overview

This is a uTools plugin project built with Vue 3 and Vite. The plugin is designed to help users quickly open local projects by managing scattered project directories and automatically detecting installed code editors.

### Project Purpose
The main goal is to create a uTools plugin that allows users to:
1. Add and manage multiple project folders
2. Automatically identify projects within these folders
3. Detect installed code editors on the system
4. Open projects with selected editors through uTools

### Technologies Used
- **Vue 3**: Frontend framework with Composition API
- **Vite**: Build tool and development server
- **uTools API**: Plugin integration with uTools platform
- **JavaScript/TypeScript**: Primary programming languages

## Project Structure

```
opencode/
├── public/
│   ├── plugin.json          # uTools plugin configuration
│   ├── preload/
│   │   ├── services.js      # Node.js services for file operations
│   │   └── package.json     # CommonJS configuration for preload
│   └── logo.png             # Plugin logo
├── src/
│   ├── main.js              # Application entry point
│   ├── main.css             # Global styles
│   ├── App.vue              # Main Vue component
│   └── setCodeDir/
│       └── index.vue        # Project directory management component
├── index.html               # HTML entry point
├── vite.config.js           # Vite configuration
└── package.json             # Project dependencies and scripts
```

## Key Configuration Files

### plugin.json
Located in `public/plugin.json`, this file configures the uTools plugin:
- Main entry point: `index.html`
- Preload script: `preload/services.js`
- Features: Defines the "setCodeDir" feature
- Development mode: Runs on `http://localhost:5173`

### Vite Configuration
Located in `vite.config.js`, configured for Vue plugin with `base: './'` for relative paths.

## Development Commands

```bash
# Development
npm run dev     # Start development server with Vite

# Build
npm run build   # Build the project with Vite
```

## Current Implementation Status

### Completed Features
1. Basic uTools plugin structure
2. Directory selection functionality using `window.utools.showOpenDialog`
3. File system operations through preload services
4. Vue 3 + Vite development setup

### Current Components
- **App.vue**: Main application component that handles plugin enter/exit events
- **setCodeDir/index.vue**: Component for selecting and reading directories
- **preload/services.js**: Node.js services for file system operations

## Development Conventions

1. **Vue 3 Composition API**: Using `setup` syntax in Vue components
2. **uTools Integration**: Using `window.utools` API for plugin functionality
3. **Node.js Preload**: File operations are handled in the preload script with CommonJS
4. **CSS Styling**: Using scoped SCSS for component styling

## Next Development Steps

Based on the requirements document, the next steps include:
1. Implementing project folder management (add, modify, delete)
2. Auto-detection of installed code editors
3. Project identification within added folders
4. Editor selection UI with default editor setting
5. Integration with uTools search functionality
6. Project search and filtering capabilities

## Requirements Summary

The plugin should:
1. Allow adding multiple project folders
2. Auto-identify projects in added folders
3. Detect installed editors and allow custom editor management
4. Integrate with uTools search (`opencode` keyword)
5. Show editor list with default editor prioritized
6. Open projects with selected editors

## Reference Plugins

1. https://github.com/mohuishou/utools
2. https://github.com/cheetah-extension/cheetah-for-utools