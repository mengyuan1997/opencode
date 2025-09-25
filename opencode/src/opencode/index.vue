<script setup>
  // 列表模式不会  使用页面进行编写

  let codeDirs = ref([]);

  const getCodeDirs = () => {
    codeDirs.value = window.services.getCodeDirList();
  };

  onMounted(() => {
    getCodeDirs();
  });
</script>

<template>
  <div class="openCode" v-if="codeDirs.length > 0">
    <div class="item" v-for="item in codeDirs" :key="item.id">
      <div class="projectInfo">
        <div class="name" v-if="item.name">{{ item.name }}</div>
        <div class="path">{{ item.path }}</div>
      </div>
      <div class="type" v-if="item.type">{{ item.type }}</div>
      <div class="ide" v-if="item.ide">{{ item.ideName }}</div>
    </div>
  </div>
  <div class="empty" v-else>
    <el-empty description="暂未添加项目，请先添加项目" />
  </div>
</template>
<style lang="scss" scoped>
  .openCode {
    width: 100%;
    height: 500px;
    background-color: #fff;
    overflow-y: auto;
    .item {
      width: 100%;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ccc;
      padding: 0 20px;
      box-sizing: border-box;
      cursor: pointer;
      &:nth-of-type(1) {
        border-top: 1px solid #ccc;
      }
      &:hover {
        background-color: #f5f5f5;
      }
      .projectInfo {
        .name {
          font-size: 16px;
        }
        .path {
          font-size: 12px;
          color: #464343;
        }
      }
      .ide {
        font-size: 16px;
        color: #464343;
      }
    }
  }
  .empty{
    width: 100%;
    height: 500px;
  }
</style>
