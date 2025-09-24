const {
  readDir,
  getCodeDirList,
  openPath,
  updateCodeDirList,
  deleteCodeDirList
} = require("./tools/setCodeDir");

const {
  getLocalIdeList,
  getIdeList,
  updateIdeList,
  resetIdeList
} = require("./tools/setIde");

// 通过 window 对象向渲染进程注入 nodejs 能力
window.services = {
  // 设置代码目录
  readDir,
  // 获取代码目录
  getCodeDirList,
  // 打开本地目录
  openPath,
  // 更新代码目录
  updateCodeDirList,
  // 删除代码目录
  deleteCodeDirList,
  // 检测安装的编辑器
  getLocalIdeList,
  // 获取本地编辑器
  getIdeList,
  // 更新编辑器
  updateIdeList,
  // 重置编辑器
  resetIdeList
};
