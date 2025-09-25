/**
 * 设置本地编辑器
 */
const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("child_process");

// 引入UUID生成函数
const { getUUID } = require("./uuid");

const COMMON_IDE_PATHS = {
  // Windows
  "Visual Studio Code": [
    "C:/Users/*/AppData/Local/Programs/Microsoft VS Code/Code.exe",
    "C:/Program Files/Microsoft VS Code/Code.exe",
    "C:/Program Files (x86)/Microsoft VS Code/Code.exe",
    "C:/Users/*/AppData/Local/Programs/Microsoft VS Code Insiders/Code.exe"
  ],
  "Visual Studio": [
    "C:/Program Files (x86)/Microsoft Visual Studio/*/Community/Common7/IDE/devenv.exe",
    "C:/Program Files/Microsoft Visual Studio/*/Community/Common7/IDE/devenv.exe"
  ],
  "IntelliJ IDEA": [
    "C:/Program Files/JetBrains/IntelliJ IDEA */bin/idea64.exe",
    "C:/Users/*/AppData/Roaming/JetBrains/IntelliJ IDEA */bin/idea64.exe"
  ],
  "PyCharm": [
    "C:/Program Files/JetBrains/PyCharm */bin/pycharm64.exe",
    "C:/Users/*/AppData/Roaming/JetBrains/PyCharm */bin/pycharm64.exe"
  ],
  "WebStorm": [
    "C:/Program Files/JetBrains/WebStorm */bin/webstorm64.exe",
    "C:/Users/*/AppData/Roaming/JetBrains/WebStorm */bin/webstorm64.exe"
  ],
  "Sublime Text": [
    "C:/Program Files/Sublime Text */sublime_text.exe",
    "C:/Program Files (x86)/Sublime Text */sublime_text.exe"
  ],
  "Atom": [
    "C:/Users/*/AppData/Local/atom/atom.exe",
    "C:/Users/*/AppData/Local/Atom/Atom.exe"
  ],
  "Notepad++": [
    "C:/Program Files/Notepad++/notepad++.exe",
    "C:/Program Files (x86)/Notepad++/notepad++.exe"
  ],
  "Cursor": [
    "C:/Users/*/AppData/Local/Programs/Cursor/resources/app/bin/cursor.exe",
    "C:/Users/*/AppData/Local/Programs/Cursor/Cursor.exe",
    "C:/Program Files/Cursor/Cursor.exe",
    "C:/Program Files (x86)/Cursor/Cursor.exe"
  ],
  "HBuilder": [
    "C:/Program Files/HBuilder/HBuilder.exe",
    "C:/Program Files (x86)/HBuilder/HBuilder.exe",
    "C:/Program Files/dcloud/HBuilder/HBuilder.exe",
    "C:/Program Files (x86)/dcloud/HBuilder/HBuilder.exe"
  ],
  "Trae": [
    "C:/Users/*/AppData/Local/Programs/Trae/Trae.exe",
    "C:/Program Files/Trae/Trae.exe",
    "C:/Program Files (x86)/Trae/Trae.exe"
  ],
  "CodeBuddy": [
    "C:/Users/*/AppData/Local/Programs/CodeBuddy/CodeBuddy.exe",
    "C:/Program Files/CodeBuddy/CodeBuddy.exe",
    "C:/Program Files (x86)/CodeBuddy/CodeBuddy.exe"
  ],
  "Lingma": [
    "C:/Users/*/AppData/Local/Programs/Lingma/Lingma.exe",
    "C:/Program Files/Lingma/Lingma.exe",
    "C:/Program Files (x86)/Lingma/Lingma.exe"
  ],

  // macOS
  "Visual Studio Code": [
    "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code",
    "/Applications/Visual Studio Code - Insiders.app/Contents/Resources/app/bin/code"
  ],
  "Xcode": [
    "/Applications/Xcode.app/Contents/MacOS/Xcode"
  ],
  "IntelliJ IDEA": [
    "/Applications/IntelliJ\\ IDEA*.app/Contents/MacOS/idea",
    "/Users/*/Applications/IntelliJ\\ IDEA*.app/Contents/MacOS/idea"
  ],
  "PyCharm": [
    "/Applications/PyCharm*.app/Contents/MacOS/pycharm",
    "/Users/*/Applications/PyCharm*.app/Contents/MacOS/pycharm"
  ],
  "WebStorm": [
    "/Applications/WebStorm*.app/Contents/MacOS/webstorm",
    "/Users/*/Applications/WebStorm*.app/Contents/MacOS/webstorm"
  ],
  "Cursor": [
    "/Applications/Cursor.app/Contents/MacOS/Cursor",
    "/Users/*/Applications/Cursor.app/Contents/MacOS/Cursor"
  ],
  "HBuilder": [
    "/Applications/HBuilder.app/Contents/MacOS/HBuilder",
    "/Users/*/Applications/HBuilder.app/Contents/MacOS/HBuilder"
  ],

  // Linux
  "Visual Studio Code": [
    "/usr/share/code/bin/code",
    "/usr/bin/code",
    "/opt/visual-studio-code/bin/code",
    "/home/*/vscode/bin/code"
  ],
  "Sublime Text": [
    "/usr/bin/subl",
    "/opt/sublime_text/sublime_text",
    "/usr/local/bin/sublime_text"
  ],
  "Vim": [
    "/usr/bin/vim",
    "/bin/vim",
    "/usr/local/bin/vim"
  ],
  "Neovim": [
    "/usr/bin/nvim",
    "/usr/local/bin/nvim"
  ],
  "Nano": [
    "/usr/bin/nano",
    "/bin/nano"
  ],
  "Cursor": [
    "/usr/bin/cursor",
    "/opt/Cursor/cursor",
    "/usr/local/bin/cursor",
    "/home/*/cursor/cursor"
  ]
};

const IDE_EXECUTABLES = {
  // Windows可执行文件
  "Visual Studio Code": "Code.exe",
  "Visual Studio": "devenv.exe",
  "IntelliJ IDEA": "idea64.exe",
  "PyCharm": "pycharm64.exe",
  "WebStorm": "webstorm64.exe",
  "Sublime Text": "sublime_text.exe",
  "Atom": "atom.exe",
  "Notepad++": "notepad++.exe",
  "Android Studio": "studio64.exe",
  "Eclipse": "eclipse.exe",
  "Cursor": "Cursor.exe",
  "HBuilder": "HBuilder.exe",
  "Trae": "Trae.exe",
  "CodeBuddy": "CodeBuddy.exe",
  "Lingma": "Lingma.exe",

  // macOS可执行文件
  "Xcode": "Xcode",
  "Visual Studio Code": "code",
  "Cursor": "Cursor",
  "HBuilder": "HBuilder",

  // Linux可执行文件
  "Vim": "vim",
  "Neovim": "nvim",
  "Nano": "nano",
  "Emacs": "emacs",
  "Cursor": "cursor"
};

// 获取安装编辑器
const getLocalIdeList = () => {
  const detectedIdes = [];
  const os = process.platform;

  // 检查常见IDE路径
  Object.keys(COMMON_IDE_PATHS).forEach(ideName => {
    const paths = COMMON_IDE_PATHS[ideName];

    for (const pathPattern of paths) {
      try {
        // 在Windows上，我们需要展开通配符
        if (os === "win32") {
          const expandedPaths = expandWindowsGlob(pathPattern);
          for (const expandedPath of expandedPaths) {
            if (fs.existsSync(expandedPath)) {
              const ideEntry = {
                id: getUUID(),
                name: ideName,
                path: expandedPath,
                command: getCommandForIde(ideName, expandedPath),
                explanation: `${ideName} 通过常见安装路径检测到`
              };
              if (!detectedIdes.some(item => item.name === ideName)) {
                detectedIdes.push(ideEntry);
              }
              break; // 找到一个，无需检查其他路径
            }
          }
        } else {
          // 对于Unix类系统，只需检查路径是否存在
          if (fs.existsSync(pathPattern)) {
            const ideEntry = {
              id: getUUID(),
              name: ideName,
              path: pathPattern,
              command: getCommandForIde(ideName, pathPattern),
              explanation: `${ideName} 通过常见安装路径检测到`
            };
            if (!detectedIdes.some(item => item.name === ideName)) {
              detectedIdes.push(ideEntry);
            }
            break; // 找到一个，无需检查其他路径
          }
        }
      } catch (error) {
        // 继续下一个路径
        continue;
      }
    }
  });

  // 检查PATH环境变量中的常见可执行文件
  const pathEnv = process.env.PATH || "";
  const pathDirs = pathEnv.split(path.delimiter);

  Object.keys(IDE_EXECUTABLES).forEach(ideName => {
    const executable = IDE_EXECUTABLES[ideName];

    for (const dir of pathDirs) {
      try {
        const exePath = path.join(dir, executable);
        if (fs.existsSync(exePath)) {
          const ideEntry = {
            id: getUUID(),
            name: ideName,
            path: exePath,
            command: getCommandForIde(ideName, exePath),
            explanation: `${ideName} 通过PATH环境变量检测到`
          };
          if (!detectedIdes.some(item => item.name === ideName)) {
            detectedIdes.push(ideEntry);
          }
          break; // 在PATH中找到，无需继续搜索
        }
      } catch (error) {
        // 继续下一个目录
        continue;
      }
    }
  });

  // 使用which/where命令检查VSCode
  try {
    let codePath = "";
    if (os === "win32") {
      codePath = execSync("where code", { encoding: "utf8" }).trim();
    } else {
      codePath = execSync("which code", { encoding: "utf8" }).trim();
    }

    if (codePath && !codePath.includes("not found")) {
      const ideEntry = {
        id: getUUID(),
        name: "Visual Studio Code",
        path: codePath,
        command: getCommandForIde("Visual Studio Code", codePath),
        explanation: "VS Code 通过命令行检测到"
      };
      if (!detectedIdes.some(item => item.name === "Visual Studio Code")) {
        detectedIdes.push(ideEntry);
      }
    }
  } catch (error) {
    // VS Code未通过命令行找到，继续
  }

  // 通过命令行检查其他编辑器
  const editorsToCheck = ["cursor", "codebuddy", "lingma", "trae"];
  for (const editor of editorsToCheck) {
    try {
      let editorPath = "";
      if (os === "win32") {
        editorPath = execSync(`where ${editor}`, { encoding: "utf8" }).trim();
      } else {
        editorPath = execSync(`which ${editor}`, { encoding: "utf8" }).trim();
      }

      if (editorPath && !editorPath.includes("not found")) {
        // 从可执行文件确定实际编辑器名称
        let editorName = editor.charAt(0).toUpperCase() + editor.slice(1);
        if (editor === "codebuddy") editorName = "CodeBuddy";
        if (editor === "lingma") editorName = "Lingma";
        if (editor === "trae") editorName = "Trae";

        const ideEntry = {
          id: getUUID(),
          name: editorName,
          path: editorPath,
          command: getCommandForIde(editorName, editorPath),
          explanation: `${editorName} 通过命令行检测到`
        };
        if (!detectedIdes.some(item => item.name === editorName)) {
          detectedIdes.push(ideEntry);
        }
      }
    } catch (error) {
      // 编辑器未通过命令行找到，继续其他
      continue;
    }
  }

  // 检查Windows上的Git Bash
  if (os === "win32") {
    const gitBashPaths = [
      "C:/Program Files/Git/bin/bash.exe",
      "C:/Program Files (x86)/Git/bin/bash.exe",
      "C:/Users/*/AppData/Local/Programs/Git/bin/bash.exe"
    ];

    for (const gitBashPath of gitBashPaths) {
      const expandedPaths = expandWindowsGlob(gitBashPath);
      for (const expandedPath of expandedPaths) {
        if (fs.existsSync(expandedPath)) {
          const ideEntry = {
            id: getUUID(),
            name: "Git Bash",
            path: expandedPath,
            command: getCommandForIde("Git Bash", expandedPath),
            explanation: "Git Bash 通过常见安装路径检测到"
          };
          if (!detectedIdes.some(item => item.name === "Git Bash")) {
            detectedIdes.push(ideEntry);
          }
          break;
        }
      }
    }
  }

//   将编辑器保存到本地
  utools.dbStorage.setItem("ideList", detectedIdes);

  return detectedIdes;
};

// 辅助函数来展开Windows通配符路径（简化）
function expandWindowsGlob(globPattern) {
  if (!globPattern.includes("*") && !globPattern.includes("?")) {
    return [globPattern];
  }

  const parts = globPattern.split(/[\\/]/);
  const results = [""];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const newResults = [];

    if (part === "*") {
      for (const result of results) {
        const dirPath = result === "" ? "" : result;
        try {
          const dirContents = fs.readdirSync(dirPath || ".");
          for (const item of dirContents) {
            if (fs.statSync(path.join(dirPath, item)).isDirectory()) {
              newResults.push(path.join(dirPath, item).replace(/\\/g, "/"));
            }
          }
        } catch (error) {
          // 忽略错误并继续
        }
      }
    } else {
      for (const result of results) {
        newResults.push(path.join(result, part).replace(/\\/g, "/"));
      }
    }

    results.length = 0;
    results.push(...newResults);
  }

  return results;
}

// 根据IDE名称和路径生成启动命令
function getCommandForIde(ideName, idePath) {
  const os = process.platform;

  // 根据不同操作系统和IDE类型返回对应的启动命令
  if (os === "win32") {
    // Windows系统
    switch (ideName) {
      case "Visual Studio Code":
        return `code`;
      case "Visual Studio":
        return `"${idePath}"`;
      case "IntelliJ IDEA":
        return `"${idePath}"`;
      case "PyCharm":
        return `"${idePath}"`;
      case "WebStorm":
        return `"${idePath}"`;
      case "Sublime Text":
        return `"${idePath}"`;
      case "Atom":
        return `"${idePath}"`;
      case "Notepad++":
        return `"${idePath}"`;
      case "Cursor":
        return `"${idePath}"`;
      case "HBuilder":
        return `"${idePath}"`;
      case "Trae":
        return `trae`;
      case "CodeBuddy":
        return `buddy`;
      case "Lingma":
        return `lingma`;
      case "Git Bash":
        return `"${idePath}"`;
      default:
        return `"${idePath}"`;
    }
  } else if (os === "darwin") {
    // macOS系统
    switch (ideName) {
      case "Visual Studio Code":
        return `code`;
      case "Xcode":
        return `xed`;
      case "IntelliJ IDEA":
        return `open -a "IntelliJ IDEA"`;
      case "PyCharm":
        return `open -a "PyCharm"`;
      case "WebStorm":
        return `open -a "WebStorm"`;
      case "Sublime Text":
        return `open -a "Sublime Text"`;
      case "Cursor":
        return `open -a "Cursor"`;
      case "HBuilder":
        return `open -a "HBuilder"`;
      default:
        return `open -a "${ideName}"`;
    }
  } else {
    // Linux系统
    switch (ideName) {
      case "Visual Studio Code":
        return `code`;
      case "Sublime Text":
        return `subl`;
      case "Vim":
        return `vim`;
      case "Neovim":
        return `nvim`;
      case "Nano":
        return `nano`;
      case "Emacs":
        return `emacs`;
      case "Cursor":
        return `cursor`;
      default:
        return idePath.split('/').pop(); // 默认返回可执行文件名
    }
  }
}

// 获取本地编辑器
const getIdeList = () => {
  const ideList = utools.dbStorage.getItem("ideList") || []
  return ideList;
}

// 更新编辑器
const updateIdeList = (ideList) => {
  utools.dbStorage.setItem("ideList", JSON.parse(ideList));
}
// 重置编辑器
const resetIdeList = () => {
  utools.dbStorage.removeItem("ideList");
  utools.dbStorage.removeItem("defaultIde");
  let codeDirList = utools.dbStorage.getItem("codeDirList") || [];
  console.log("🚀 ~ resetIdeList ~ codeDirList:", codeDirList)
  codeDirList.map(item => {
    item.ideId = "";
    item.ideName = "";
    item.ideId = "";
  });
  console.log("🚀 ~ resetIdeList ~ codeDirList-----:", codeDirList)

  utools.dbStorage.setItem("codeDirList", codeDirList);
}

// 设置默认编辑器
const setDefaultIde = (ide) => {
  utools.dbStorage.setItem("defaultIde", JSON.parse(ide));
}

// 获取当前默认编辑器
const getDefaultIde = () => {
  return utools.dbStorage.getItem("defaultIde") || {};
}

module.exports = {
    getLocalIdeList,
    getIdeList,
    updateIdeList,
    resetIdeList,
    setDefaultIde,
    getDefaultIde
}