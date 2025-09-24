<script setup>
  import { ref, onMounted } from "vue";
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

  let cloumnData = ref([
    {
      prop: "name",
      label: "名称",
      columnType: "line"
    },
    {
      prop: "path",
      label: "路径",
      width: 200,
      columnType: "slot"
    },
    {
      prop: "type",
      label: "类型",
      columnType: "line"
    },
    {
      prop: "ide",
      label: "ide",
      columnType: "line"
    },
    {
      prop: "operation",
      label: "操作",
      columnType: "slot",
      width: "100"
    }
  ]);


  // 打开目录
  const openPath = (row) => {
    window.services.openPath(row.path);
  };
  // 编辑
  const edit = (row) => {
    console.log(row);
  };
  // 删除
  const deleteItem = (row) => {
    console.log(row);
  };

  // 是否


  onMounted(() => {
    getCodeDirList();
  });
</script>

<template>
  <div class="setCodeDir">
    <div class="operationRow">
      <el-button type="primary" @click="openDir">添加代码目录</el-button>
      <el-button type="danger" @click="resetCodeDirList">重置</el-button>
    </div>
    <el-empty description="暂无项目目录" v-if="codeDirs.length === 0" class="empty"  />

    <template v-else>
      <ShowTable
        :cloumnData="cloumnData"
        :tableData="codeDirs"
        showIndex
        :showPage="false"
        class="setCodeDirTable"
      >
        <template #pathcolumn="{ scope }">
          <div class="pathColumn" @click="openPath(scope)">
            {{ scope.path }}
          </div>
        </template>
        <template #operationcolumn="{ scope }">
          <div class="operationRow">
            <div class="edit" @click="edit(scope.row)">编辑</div>
            <div class="delete" @click="deleteItem(scope.row)">删除</div>
          </div>
        </template>
      </ShowTable>
    </template>
  </div>
</template>
<style lang="scss" scoped>
  .setCodeDir {
    width: 90%;
    margin: 0 auto;
    .operationRow {
      display: flex;
      align-items: center;
      float: right;
      margin-right: 20px;
      margin-bottom: 20px;
    }
    .empty{
      width: 100%;
    }
    .setCodeDirTable {
      .pathColumn {
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
        color: #409eff;
      }
      .operationRow {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-around;
        color: #409eff;
        margin: 0;
        div {
          cursor: pointer;
        }
      }
    }
  }
</style>
