const fs = require("node:fs");
const path = require("node:path");
const { getUUID } = require("./tools/uuid");

// 通过 window 对象向渲染进程注入 nodejs 能力
window.services = {
  // 设置code目录
  readDir(dir) {
    let codeDirList = [];

    function searchDir(currentDir) {
      try {
        const items = fs.readdirSync(currentDir);

        // Check if current directory has a .git folder
        if (items.includes(".git")) {
          // codeDirList.push(currentDir);
          codeDirList.push({
            id: getUUID(),
            path: currentDir,
            name: "",
            type: "",
            ide: ""
          });
          return; // Stop recursion for this branch
        }

        // Check if current directory has a src folder
        if (items.includes("src")) {
          codeDirList.push({
            id: getUUID(),
            path: currentDir,
            name: "",
            type: "",
            ide: ""
          });
          return; // Stop recursion for this branch
        }

        // Continue recursion for subdirectories
        items.forEach(item => {
          const itemPath = path.join(currentDir, item);
          const stat = fs.statSync(itemPath);
          if (stat.isDirectory()) {
            searchDir(itemPath);
          }
        });
      } catch (error) {
        console.error("Error reading directory:", currentDir, error);
      }
    }

    searchDir(dir);

    // 获取之前本地存储的目录
    let oldCodeDirList = utools.dbStorage.getItem("codeDirList") || [];
    // 目录去重
    codeDirList = [...new Set([...codeDirList, ...oldCodeDirList])];

    // 将数据绑存到数据库中
    utools.dbStorage.setItem("codeDirList", codeDirList);
    console.log("项目目录:", codeDirList);

    return codeDirList;
  },
  // 获取本地的code目录
  getCodeDirList() {
    let codeDirList = utools.dbStorage.getItem("codeDirList");
    console.log("🚀 ~ getCodeDirList ~ codeDirList:", codeDirList);
    return codeDirList;
  },
  // 更新本地存储的项目信息
  updateCodeDirList(codeItem) {
    console.log("🚀 ~ updateCodeDirList ~ codeItem:", codeItem);
  },
  // 删除本地存储的项目信息
  deleteCodeDirList() {
    utools.dbStorage.removeItem("codeDirList");
  }
};
