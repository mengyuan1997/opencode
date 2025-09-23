<script setup>
  import { ref } from "vue";

  const codeDirs = ref([]);
  // 选择目录
  const openDir = () => {
    const dirPath = window.utools.showOpenDialog({
      title: "选择文件夹",
      properties: ["openDirectory"]
    });
    const result = window.services.readDir(dirPath[0]);
    codeDirs.value = result;
  };

  // 获取本地存储的项目目录
  const getCodeDirList = () => {
    const result = window.services.getCodeDirList();
    codeDirs.value = result;
  };
  // 重置项目目录
  const resetCodeDirList = () => {
    window.services.deleteCodeDirList();
    codeDirs.value = [];
  };
</script>

<template>
  <div class="operationRow">
    <el-button type="primary" @click="openDir">添加代码目录</el-button>
    <el-button type="danger" @click="resetCodeDirList">重置</el-button>
  </div>
</template>
<style lang="scss" scoped></style>
