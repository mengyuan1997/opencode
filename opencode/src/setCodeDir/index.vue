<script setup>
  import { ref,onMounted } from "vue";
  // 代码目录列表
  const codeDirs = ref([]);
  // 选择目录
  const openDir = () => {
    const dirPath = window.utools.showOpenDialog({
      title: "选择文件夹",
      properties: ["openDirectory"]
    });
    if (dirPath && dirPath.length > 0) {
      const result = window.services.readDir(dirPath[0]);
      codeDirs.value = result;
    }
  };

  // 重置项目目录
  const resetCodeDirList = () => {
    window.services.deleteCodeDirList();
    codeDirs.value = [];
  };

  // 获取本地存储的项目目录
  const getCodeDirList = () => {
    const result = window.services.getCodeDirList();
    codeDirs.value = result || [];
  };

  onMounted(() => {
    getCodeDirList();
  });
</script>

<template>
  <div class="operationRow">
    <el-button type="primary" @click="openDir">添加代码目录</el-button>
    <el-button type="danger" @click="resetCodeDirList">重置</el-button>
  </div>
</template>
<style lang="scss" scoped>
  .operationRow {
    display: flex;
    align-items: center;
    float: right;
    margin-right: 20px;
  }
</style>
