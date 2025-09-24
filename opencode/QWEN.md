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
- **Element Plus**: UI component library
- **v3-elp-ui**: Additional UI components
- **JavaScript/TypeScript**: Primary programming languages
- **SASS**: CSS preprocessor for styling

## Project Structure

```
opencode/
├── public/
│   ├── plugin.json          # uTools plugin configuration
│   ├── preload/
│   │   ├── services.js      # Node.js services for file operations
│   │   └── tools/
│   │       ├── setCodeDir.js # Code directory management functions
│   │       ├── setIde.js     # IDE management functions (currently empty)
│   │       └── uuid.js       # UUID generation utility
│   └── logo.png             # Plugin logo
├── src/
│   ├── main.js              # Application entry point
│   ├── main.css             # Global styles
│   ├── App.vue              # Main Vue component
│   ├── setCodeDir/
│   │   └── index.vue        # Project directory management component
│   └── setIde/
│       └── index.vue        # Editor management component
├── index.html               # HTML entry point
├── vite.config.js           # Vite configuration
└── package.json             # Project dependencies and scripts
```

## Key Configuration Files

### plugin.json
Located in `public/plugin.json`, this file configures the uTools plugin:
- Main entry point: `index.html`
- Preload script: `preload/services.js`
- Features: Defines the "setCodeDir" and "setIde" features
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
5. Project detection based on presence of `.git` or `src` directories
6. Database storage using `utools.dbStorage` for project and IDE information
7. UI components for project directory management with Element Plus

### Current Components
- **App.vue**: Main application component that handles plugin enter/exit events
- **setCodeDir/index.vue**: Component for selecting and reading directories, with operations to add, edit, delete projects
- **setIde/index.vue**: Component for managing editors (currently basic implementation)
- **preload/services.js**: Node.js services for file system operations
- **preload/tools/setCodeDir.js**: Functions for managing code directories including reading, storing, and updating
- **preload/tools/setIde.js**: Functions for managing IDEs (currently empty)
- **preload/tools/uuid.js**: Utility for generating UUIDs

## Development Conventions

1. **Vue 3 Composition API**: Using `setup` syntax in Vue components with TypeScript
2. **uTools Integration**: Using `window.utools` API for plugin functionality
3. **Node.js Preload**: File operations are handled in the preload script with CommonJS
4. **CSS Styling**: Using scoped SASS/SCSS for component styling
5. **Element Plus UI**: Using Element Plus components for UI elements
6. **Database Storage**: Using `utools.dbStorage` for persistent data storage

## Next Development Steps

Based on the current implementation and requirements, the next steps include:
1. ~Implementing auto-detection of installed code editors (completed)~
2. Enhancing project identification logic to support more project types
3. Adding editor selection functionality to projects
4. Implementing project search and filtering capabilities
5. Adding custom editor management functionality
6. Integrating with uTools search functionality
7. Adding the ability to open projects with selected editors

## Requirements Summary

The plugin should:
1. Allow adding multiple project folders
2. Auto-identify projects in added folders (currently detects based on .git or src folders)
3. Detect installed editors and allow custom editor management
4. Integrate with uTools search (`opencode` keyword)
5. Show editor list with default editor prioritized
6. Open projects with selected editors

## Reference Plugins

1. https://github.com/mohuishou/utools
2. https://github.com/cheetah-extension/cheetah-for-utools