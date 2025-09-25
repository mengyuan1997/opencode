/**
 * 使用编辑器打开项目
 */

/**
 * 使用指定的编辑器打开项目
 * @param {*} path 需要打开的路径
 * @param {*} ide 打开路径使用的编辑器信息
 */
const openCodeWithIde = (path, ide) => {
  // path  G:\test\demo1
  // ide  {"id":"36a8e416-c5ff-447f-a644-3c4ab8db8365","name":"Visual Studio Code","path":"D:\\develop\\vscode\\Microsoft VS Code\\bin\\code","command":"code","explanation":"Visual Studio Code 通过PATH环境变量检测到","isDefault":true}   command是执行命令
  console.log("🚀 ~ openCodeWithIde ~ path, ide:", path, ide);
};

module.exports = {
  openCodeWithIde
};
