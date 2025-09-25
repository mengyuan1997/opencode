<script setup>
  // 项目列表
  let codeDirs = ref([]);
  // ide列表
  let ideList = ref([]);
  // 默认编辑器
  let defaultIde = ref({});

  const getCodeDirs = () => {
    codeDirs.value = window.services.getCodeDirList();
  };

  const getIdeList = () => {
    ideList.value = window.services.getIdeList();
  };

  const getDefaultIde = () => {
    defaultIde.value = window.services.getDefaultIde();
  };

  // 打开项目
  const openCode = item => {
    console.log("🚀 ~ openCode ~ item:", item);
  };
  // 回车事件
  const enterCode = item => {
    console.log("🚀 ~ enterCode ~ item:", item);
  };
  // 空格事件
  const spaceCode = item => {
    console.log("🚀 ~ spaceCode ~ item:", item);
  };
  // 向右的箭头事件
  const rightArrowCode = item => {
    console.log("🚀 ~ rightArrowCode ~ item:", item);
  };
  // 向左的箭头事件
  const leftArrowCode = item => {
    console.log("🚀 ~ leftArrowCode ~ item:", item);
  };

  onMounted(() => {
    getCodeDirs();
    getIdeList();
    getDefaultIde();
  });
</script>

<template>
  <div class="openCode" v-if="codeDirs.length > 0">
    <div
      class="item"
      v-for="item in codeDirs"
      :key="item.id"
      @click="openCode(item)"
    >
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
  .empty {
    width: 100%;
    height: 500px;
  }
</style>
