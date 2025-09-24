<script setup>
  let ideList = ref([]);
  let cloumnData = ref([
    {
      prop: "name",
      label: "名称",
      columnType: "line"
    },
    {
      prop: "explanation",
      label: "说明",
      columnType: "line"
    },
    {
      prop: "operation",
      label: "操作",
      columnType: "slot",
      width: "100"
    }
  ]);

  //   检测安装的编辑器
  const getLocalIdeList = () => {
    ideList.value = window.services.getLocalIdeList();
    console.log("🚀 ~ getIdeList ~ ideList.value:", ideList.value);
  };

  // 获取本地的编辑器
  const getIdeList = () => {
    ideList.value = window.services.getIdeList() || [];
    console.log("🚀 ~ getIdeList ~ ideList.value:", ideList.value);
  };
  // 重置
  const resetIdeList = () => {
    ideList.value = [];
    window.services.resetIdeList();
  };
  // 添加编辑器
  const addIde = () => {
    console.log("添加编辑器");
  };

  // 编辑编辑器
  const edit = row => {
    console.log("🚀 ~ edit ~ row:", row);
  };
  // 删除编辑器
  const deleteItem = row => {
    console.log("🚀 ~ deleteItem ~ row:", row);
    ideList.value = ideList.value.filter(item => item.id !== row.id);
    window.services.updateIdeList(JSON.stringify(ideList.value));
  };

  onMounted(() => {
    getIdeList();
  });
</script>

<template>
  <div class="setIde">
    <div class="operationRow">
      <el-button
        type="primary"
        @click="getLocalIdeList"
        v-if="ideList.length === 0"
      >
        检测本地编辑器
      </el-button>
      <el-button type="primary" @click="addIde">添加编辑器</el-button>
      <el-button type="primary" @click="resetIdeList">重置</el-button>
    </div>
    <el-empty
      description="暂无编辑器"
      v-if="ideList.length === 0"
      class="empty"
    />
    <template v-else>
      <ShowTable
        :cloumnData="cloumnData"
        :tableData="ideList"
        showIndex
        :showPage="false"
        class="setIdeTable"
      >
        <template #operationcolumn="{ scope }">
          <div class="operationRow">
            <div class="edit" @click="edit(scope)">编辑</div>
            <div class="delete" @click="deleteItem(scope)">删除</div>
          </div>
        </template>
      </ShowTable>
    </template>
  </div>
</template>
<style lang="scss" scoped>
  .setIde {
    width: 90%;
    margin: 0 auto;
    .operationRow {
      display: flex;
      align-items: center;
      float: right;
      margin-right: 20px;
      margin-bottom: 20px;
    }
    .empty {
      width: 100%;
    }
    .setIdeTable {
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
