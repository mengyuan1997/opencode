/**
 * 使用编辑器打开项目
 */

// 设置输入框
const setSearchBox = (onChange, placeholder, isFocus) => {
  console.log("设置输入框");
  utools.setSubInput(
    ({ text }) => {
      onChange(text);
    },
    placeholder,
    isFocus
  );
};



/**
 * 使用指定的编辑器打开项目
 * @param {string} path 需要打开的路径
 * @param {object} ide 打开路径使用的编辑器信息
 * @param {string} ide.name IDE名称
 * @param {string} ide.command 执行命令
 * @param {string} [ide.path] IDE路径（可选）
 */
const openCodeWithIde = (path, ide) => {
  // 参数验证
  if (!path) {
    throw new Error("路径参数不能为空");
  }

  if (!ide || !ide.command) {
    utools.showNotification("❌ 打开项目失败: IDE信息不完整，缺少执行命令");
    throw new Error("IDE信息不完整，缺少执行命令");
  }

  try {
    // 检测操作系统
    const os = require("os");
    const { spawn } = require("child_process");
    const fs = require("fs");

    // 检查路径是否存在
    if (!fs.existsSync(path)) {
      utools.showNotification(`❌ 打开项目失败: 路径不存在: ${path}`);
      throw new Error(`路径不存在: ${path}`);
    }

    const platform = os.platform();

    let command, args;

    // 根据操作系统设置不同的命令执行方式
    if (platform === "win32") {
      // Windows系统
      // 优先直接执行IDE命令
      command = ide.command;
      args = [path];

      // 如果命令路径包含空格，通过cmd执行
      if (ide.command.includes(" ") && !ide.command.startsWith('"')) {
        command = "cmd";
        args = ["", `"${ide.command}" "${path}"`];
      }
    } else if (platform === "darwin") {
      // Mac OS系统
      // 直接执行IDE命令
      command = ide.command;
      args = [path];
    } else if (platform === "linux") {
      // Linux系统（额外支持）
      command = ide.command;
      args = [path];
    } else {
      utools.showNotification(`❌ 打开项目失败: 不支持的操作系统: ${platform}`);
      throw new Error(`不支持的操作系统: ${platform}`);
    }

    // 执行命令
    const child = spawn(command, args, {
      detached: true,
      stdio: "ignore",
      shell: platform === "win32" // Windows下使用shell模式
    });

    // 处理错误
    child.on("error", error => {
      console.error("执行命令失败:", error);
      utools.showNotification(
        `❌ 打开项目失败: 执行命令失败: ${error.message}`
      );
      throw new Error(`执行命令失败: ${error.message}`);
    });

    // 处理退出事件
    child.on("exit", (code, signal) => {
      if (code !== 0 && code !== null) {
        console.warn(`命令执行退出，退出码: ${code}, 信号: ${signal}`);
      }
    });

    // 成功启动后分离进程
    child.unref();

    utools.showNotification(`✅ 成功使用 ${ide.name} 打开项目: ${path}`);

    utools.outPlugin(true);

    return {
      success: true,
      message: `已使用 ${ide.name} 打开项目`
    };
  } catch (error) {
    console.error("❌ 打开项目失败:", error);
    utools.showNotification(`❌ 打开项目失败: ${error.message}`);
    throw error;
  }
};

module.exports = {
  setSearchBox,
  openCodeWithIde,
};
