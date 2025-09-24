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

//   获取本地编辑器
const getIdeList = () => {
  ideList.value = window.services.getIdeList();
};
// 添加编辑器
const addIde = () => {
    console.log('添加编辑器');

}
</script>

<template>
  <div class="setIde">
    <div class="operationRow">
      <el-button type="primary" @click="getIdeList">获取本地编辑器</el-button>
      <el-button type="primary" @click="addIde">添加编辑器</el-button>
    </div>
    <el-empty
      description="暂无编辑器"
      v-if="ideList.length === 0"
      class="empty"
    />
    <template v-else>
      <ShowTable :cloumnData="cloumnData" :tableData="ideList" showIndex :showPage="false" class="setIdeTable"></ShowTable>
    </template>
  </div>
</template>
<style lang="scss" scoped></style>
