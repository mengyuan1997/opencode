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
  resetIdeList,
  setDefaultIde,
  getDefaultIde
} = require("./tools/setIde");


const {openCodeWithIde,setSearchBox} = require("./tools/opencode");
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
  resetIdeList,
  // 设置默认编辑器
  setDefaultIde,
  // 获取当前默认编辑器
  getDefaultIde,

  // 使用编辑器打开啊项目
  openCodeWithIde,
  // 设置搜索框
  setSearchBox,
};

// window.exports = {



//   opencode: {
//     mode: "list",
//     args: {
//       // 进入插件时触发，用于显示项目列表
//       enter: (action, callbackSetList) => {
//         console.log("进入opencode插件，action:", action);

//         try {
//           // 获取本地存储的项目目录列表
//           const codeDirList = utools.dbStorage.getItem("codeDirList") || [];
//           console.log("获取到的项目列表:", codeDirList);

//           // 先提供一个测试项目确保列表能正常显示
//           let listItems = [];

//           if (codeDirList.length === 0) {
//             // 如果没有项目，显示提示信息
//             listItems.push({
//               title: "暂无项目",
//               description: "请先使用 setCodeDir 命令添加项目目录",
//               searchKey: "暂无项目",
//               projectData: null
//             });
//           } else {
//             // 将项目列表转换为uTools列表格式
//             listItems = codeDirList.map(project => {
//               // 获取项目显示名称
//               const displayName =
//                 project.name && project.name.trim() !== ""
//                   ? project.name
//                   : project.path
//                       .replace(/[\\\/]$/, "")
//                       .split(/[\\\/]/)
//                       .pop();

//               // 获取项目类型显示
//               const typeDisplay =
//                 project.type && project.type.trim() !== ""
//                   ? project.type
//                   : "项目";

//               return {
//                 title: displayName,
//                 description: `${typeDisplay} • ${project.path}`,
//                 searchKey: `${displayName} ${typeDisplay} ${project.path}`,
//                 projectData: project
//               };
//             });
//           }

//           console.log("设置列表项:", listItems);
//           // 设置列表数据
//           callbackSetList(listItems);
//         } catch (error) {
//           console.error("enter方法出错:", error);
//           // 出错时也要提供一个列表项
//           callbackSetList([
//             {
//               title: "加载出错",
//               description: "请检查控制台错误信息",
//               searchKey: "加载出错",
//               projectData: null
//             }
//           ]);
//         }
//       },

//       // 选择列表项时触发
//       select: (action, itemData, callbackSetList) => {
//         console.log("选择项目:", itemData);

//         if (!itemData.projectData) {
//           utools.showNotification("请先添加项目目录");
//           return;
//         }

//         const project = itemData.projectData;

//         try {
//           // 获取IDE列表
//           const ideList = utools.dbStorage.getItem("ideList") || [];
//           console.log("IDE列表:", ideList);

//           // 如果项目配置了默认IDE，使用配置的IDE
//           if (project.ide && project.ide.trim() !== "") {
//             const selectedIde = ideList.find(
//               ide => ide.command === project.ide
//             );
//             if (selectedIde) {
//               // 使用配置的IDE打开项目
//               const { exec } = require("child_process");
//               exec(
//                 `${project.ide} "${project.path}"`,
//                 (error, stdout, stderr) => {
//                   if (error) {
//                     console.error("执行错误:", error);
//                     utools.showNotification(`打开项目失败: ${error.message}`);
//                     return;
//                   }
//                   utools.showNotification(
//                     `已使用 ${selectedIde.name} 打开项目`
//                   );
//                   // 关闭插件窗口
//                   utools.hideMainWindow();
//                 }
//               );
//             } else {
//               utools.showNotification("未找到配置的IDE");
//             }
//           } else {
//             // 如果没有配置IDE，使用系统默认方式打开目录
//             utools.shellShowItemInFolder(project.path);
//             utools.showNotification("已在文件资源管理器中打开项目目录");
//             // 关闭插件窗口
//             utools.hideMainWindow();
//           }
//         } catch (error) {
//           console.error("打开项目出错:", error);
//           utools.showNotification(`打开项目失败: ${error.message}`);
//         }
//       },

//       // 搜索时触发
//       search: (action, searchWord, callbackSetList) => {
//         console.log("搜索项目:", searchWord);

//         try {
//           // 获取本地存储的项目目录列表
//           const codeDirList = utools.dbStorage.getItem("codeDirList") || [];

//           // 过滤搜索结果
//           const filteredProjects = codeDirList.filter(project => {
//             const displayName =
//               project.name && project.name.trim() !== ""
//                 ? project.name
//                 : project.path
//                     .replace(/[\\\/]$/, "")
//                     .split(/[\\\/]/)
//                     .pop();

//             const typeDisplay =
//               project.type && project.type.trim() !== ""
//                 ? project.type
//                 : "项目";

//             const searchContent =
//               `${displayName} ${typeDisplay} ${project.path}`.toLowerCase();
//             return searchContent.includes(searchWord.toLowerCase());
//           });

//           // 将过滤后的项目列表转换为uTools列表格式
//           const listItems = filteredProjects.map(project => {
//             const displayName =
//               project.name && project.name.trim() !== ""
//                 ? project.name
//                 : project.path
//                     .replace(/[\\\/]$/, "")
//                     .split(/[\\\/]/)
//                     .pop();

//             const typeDisplay =
//               project.type && project.type.trim() !== ""
//                 ? project.type
//                 : "项目";

//             return {
//               title: displayName,
//               description: `${typeDisplay} • ${project.path}`,
//               searchKey: `${displayName} ${typeDisplay} ${project.path}`,
//               projectData: project
//             };
//           });

//           // 如果没有搜索结果，显示提示信息
//           if (listItems.length === 0) {
//             listItems.push({
//               title: "未找到匹配的项目",
//               description: `搜索关键词: ${searchWord}`,
//               searchKey: "未找到匹配的项目",
//               projectData: null
//             });
//           }

//           // 设置搜索结果列表数据
//           callbackSetList(listItems);
//         } catch (error) {
//           console.error("搜索方法出错:", error);
//           callbackSetList([
//             {
//               title: "搜索出错",
//               description: "请检查控制台错误信息",
//               searchKey: "搜索出错",
//               projectData: null
//             }
//           ]);
//         }
//       }
//     }
//   },


// };
