/**
 * 设置代码目录
 */
const fs = require("node:fs");
const path = require("node:path");
const { getUUID } = require("./uuid");

// 设置code目录
const readDir = dir => {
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
          ide: "",
          ideName:"",
          ideId:""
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
          ide: "",
          ideName: "",
          ideId: ""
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
  let newCodeDirList = oldCodeDirList;

  if (oldCodeDirList.length > 0) {
    codeDirList.map(item => {
      let isExists = oldCodeDirList.filter(
        oldItem => oldItem.path === item.path
      );
      console.log("🚀 ~ readDir ~ isExists:", isExists);
      if (isExists.length === 0) {
        newCodeDirList.push(item);
      }
    });
  } else {
    newCodeDirList = codeDirList;
  }

  // 将数据绑存到数据库中
  utools.dbStorage.setItem("codeDirList", newCodeDirList);
  console.log("项目目录:", newCodeDirList);

  return newCodeDirList;
};
// 获取本地的code目录
const getCodeDirList = () => {
  let codeDirList = utools.dbStorage.getItem("codeDirList");
  return codeDirList;
};
// 打开本地目录
const openPath = path => {
  utools.shellShowItemInFolder(path);
};
// 更新数据
const updateCodeDirList = codeDirList => {
  utools.dbStorage.setItem("codeDirList", JSON.parse(codeDirList));
};

// 删除本地存储的项目信息
const deleteCodeDirList = () => {
  utools.dbStorage.removeItem("codeDirList");
};

module.exports = {
  readDir,
  getCodeDirList,
  openPath,
  updateCodeDirList,
  deleteCodeDirList
};
