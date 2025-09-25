<script setup>
  import { ElMessage } from "element-plus";
  import { FolderOpened } from "@element-plus/icons-vue";

  // 项目列表
  let codeDirs = ref([]);
  // ide列表
  let ideList = ref([]);
  // 默认编辑器
  let defaultIde = ref({});
  // 当前选中的item索引
  let selectedIndex = ref(0);
  // 当前编辑器选中的索引
  let selectedIdeIndex = ref(0);
  // 当前选中的项目
  let currentItem = ref();
  // 原始的项目列表
  let originalCodeDirs = ref([]);
  // 搜索文件
  let searchInput = ref("");

  const getCodeDirs = () => {
    codeDirs.value = window.services.getCodeDirList();
    originalCodeDirs.value = codeDirs.value;
    // 重置选中索引，确保不超出范围
    if (
      codeDirs.value.length > 0 &&
      selectedIndex.value >= codeDirs.value.length
    ) {
      selectedIndex.value = 0;
    }
  };
  // 获取ide列表
  const getIdeList = () => {
    ideList.value = window.services.getIdeList();
  };
  // 获取默认编辑器
  const getDefaultIde = () => {
    defaultIde.value = window.services.getDefaultIde();
  };

  // 获取当前选中的item
  const getCurrentSelectedItem = () => {
    if (codeDirs.value.length === 0) return null;
    return codeDirs.value[selectedIndex.value] || null;
  };

  // 滚动到选中项
  const scrollToSelectedItem = () => {
    nextTick(() => {
      const container = document.querySelector(".openCode");
      if (!container) return;

      // 通过ref获取选中项元素（更好的方式）
      const items = container.querySelectorAll(".item");
      const selectedItem = items[selectedIndex.value];

      if (selectedItem) {
        // 使用Element.scrollIntoView方法，提供更好的兼容性
        selectedItem.scrollIntoView({
          block: "nearest", // 防止过度滚动
          behavior: "smooth"
        });
      }
    });
  };

  // 上下箭头切换选中项
  const handleArrowNavigation = direction => {
    if (codeDirs.value.length === 0) return;

    if (direction === "up") {
      selectedIndex.value =
        selectedIndex.value > 0
          ? selectedIndex.value - 1
          : codeDirs.value.length - 1;
    } else if (direction === "down") {
      selectedIndex.value =
        selectedIndex.value < codeDirs.value.length - 1
          ? selectedIndex.value + 1
          : 0;
    }

    // 自动滚动到选中项
    scrollToSelectedItem();
  };

  // 键盘事件处理
  const handleKeydown = event => {
    console.log("🚀 ~ handleKeydown ~ event:", event);
    const currentItem = getCurrentSelectedItem();
    currentItem.value = currentItem;
    if (!currentItem) return;

    if (!selectIde.value) {
      switch (event.key) {
        case "Enter":
          event.preventDefault();
          enterCode(currentItem);
          break;
        case "O":
          event.preventDefault();
          spaceCode(currentItem);
          break;
        case "ArrowUp":
          event.preventDefault();
          handleArrowNavigation("up");
          break;
        case "ArrowDown":
          event.preventDefault();
          handleArrowNavigation("down");
          break;
        case "ArrowLeft":
          event.preventDefault();
          leftArrowCode(currentItem);
          break;
        case "ArrowRight":
          event.preventDefault();
          rightArrowCode(currentItem);
          break;
      }
    } else {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          leftArrowCode(currentItem);
          break;
        case "Tab":
          event.preventDefault();
          selectedIdeIndex.value =
            selectedIdeIndex.value < ideList.value.length - 1
              ? selectedIdeIndex.value + 1
              : 0;
          break;
        case "Enter":
          event.preventDefault();
          confirmIde();
          break;
      }
    }
  };

  // 点击item时更新选中状态
  const handleItemClick = (item, index) => {
    selectedIndex.value = index;
    openCode(item);
  };

  // 打开项目
  const openCode = item => {
    enterCode(item);
  };
  // 回车事件
  const enterCode = item => {
    // 确定要使用的IDE
    let targetIde = null;

    // 1. 优先使用项目设置的IDE
    if (item.ide && item.ideName) {
      targetIde = ideList.value.find(e => e.id === item.ideId);
    }
    // 2. 如果项目没有设置IDE，使用默认IDE
    else if (defaultIde.value && defaultIde.value.id) {
      targetIde = defaultIde.value;
    }

    // 3. 如果都没有设置，给出提示
    if (!targetIde) {
      console.warn("当前项目没有设置默认编辑器且未设置全局编辑器");
      ElMessage.warning("当前项目没有设置默认编辑器且未设置全局编辑器");
      return;
    }

    // 4. 使用确定的IDE打开项目
    try {
      // 调用服务打开项目
      window.services.openCodeWithIde(item.path, targetIde);

      // ElMessage.success(`已使用 ${targetIde.name} 打开项目`);
    } catch (error) {
      ElMessage.error(`打开项目失败: ${error.message || error}`);
    }
  };
  // 空格事件
  const spaceCode = item => {
    if (!defaultIde.value.id) {
      ElMessage.warning("暂未设置默认编辑器");
      return;
    }
    try {
      // 调用服务打开项目
      window.services.openCodeWithIde(item.path, defaultIde.value);
      // ElMessage.success(`已使用 ${defaultIde.value.name} 打开项目`);
    } catch (error) {
      ElMessage.error(`打开项目失败: ${error.message || error}`);
    }
  };

  // 是否选择编辑器
  let selectIde = ref(false);

  // 向右的箭头事件
  const rightArrowCode = item => {
    if (!currentItem.value?.id) {
      currentItem.value = codeDirs.value[selectedIndex.value];
    }
    selectIde.value = true;
  };
  // 向左的箭头事件
  const leftArrowCode = item => {
    selectIde.value = false;
  };

  // 确定编辑器
  const confirmIde = () => {
    let targetIde = ideList.value[selectedIdeIndex.value];
    selectIdeItem(targetIde);
  };

  // 使用选中的编辑器打开
  const selectIdeItem = item => {
    selectedIdeIndex.value = ideList.value.findIndex(e => e.id === item.id);

    try {
      // 调用服务打开项目
      window.services.openCodeWithIde(currentItem.value.path, item);
      leftArrowCode();
    } catch (error) {
      ElMessage.error(`打开项目失败: ${error.message || error}`);
    }
  };

  // 根据搜索框筛选项目
  const filterCodeDirs = input => {
    // 根据项目名称进行模糊段筛选  还需要兼容路径
    searchInput.value = input;

    codeDirs.value =
      input.length > 0
        ? originalCodeDirs.value.filter(
            item => item.name.includes(input) || item.path.includes(input)
          )
        : originalCodeDirs.value;
  };

  const setSearchBox = () => {
    window.services.setSearchBox(filterCodeDirs, "搜索项目", true);
  };

  onMounted(() => {
    setSearchBox();

    getCodeDirs();
    getIdeList();
    getDefaultIde();

    // 添加键盘事件监听
    document.addEventListener("keydown", handleKeydown);

    // 初始时滚动到第一个项目
    nextTick(() => {
      scrollToSelectedItem();
    });
  });

  onUnmounted(() => {
    // 组件卸载时移除事件监听器
    document.removeEventListener("keydown", handleKeydown);
  });
</script>

<template>
  <div class="openCode" v-if="codeDirs.length > 0">
    <div
      class="item"
      v-for="(item, index) in codeDirs"
      :key="item.id"
      :class="{ selected: selectedIndex === index }"
      @click="handleItemClick(item, index)"
    >
      <div class="projectInfo">
        <div class="name" v-if="item.name">
          <el-icon>
            <FolderOpened />
          </el-icon>
          {{ item.name }}
        </div>
        <div class="path">{{ item.path }}</div>
      </div>
      <div class="info-section">
        <div class="type" v-if="item.type">
          <el-tag size="small" type="success">
            {{ item.type }}
          </el-tag>
        </div>
        <div class="ide" v-if="item.ideName">
          <el-tag size="small" type="info" class="ide-tag">
            {{ item.ideName }}
          </el-tag>
        </div>
      </div>
    </div>
  </div>
  <div class="empty" v-else>
    <el-empty
      class="emptyDom"
      :image-size="100"
      :description="
        !searchInput.length ? '暂未添加项目，请先添加项目' : '暂无搜索结果'
      "
    />
  </div>

  <!-- 编辑器弹框 -->
  <el-dialog
    v-model="selectIde"
    title="选择编辑器"
    :close-on-click-modal="false"
    :show-close="false"
    center
    width="400"
  >
    <div class="selectIdeBox">
      <div
        class="ideItem"
        v-for="(item, index) in ideList"
        :key="item.id"
        @click="selectIdeItem(item)"
        :class="{ 'selected-ide': selectedIdeIndex === index }"
      >
        <el-tag
          :type="
            selectedIdeIndex === index
              ? 'danger'
              : currentItem.ideId === item.id
              ? 'primary'
              : defaultIde.id === item.id
              ? 'success'
              : 'info'
          "
        >
          {{ item.name }}
        </el-tag>
      </div>
    </div>
  </el-dialog>
</template>
<style lang="scss" scoped>
  .openCode {
    width: 100%;
    height: 500px;
    background-color: #fff;
    overflow-y: auto;

    .item {
      width: 100%;
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ebeef5;
      padding: 12px 20px;
      box-sizing: border-box;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;

      &:first-child {
        border-top: 1px solid #ebeef5;
      }

      &:hover {
        background-color: #f5f7fa;
      }

      // 选中状态样式
      &.selected {
        background-color: #e6f3ff;
        border-left: 4px solid #409eff;
        transform: translateX(4px);
        box-shadow: 0 4px 8px rgba(64, 158, 255, 0.1);

        &:hover {
          background-color: #d9ecff;
        }
      }

      .projectInfo {
        display: flex;
        flex-direction: column;
        flex: 1;

        .name {
          font-size: 16px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;

          .el-icon {
            color: #409eff;
          }
        }

        .path {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 70%;
        }
      }

      .info-section {
        display: flex;
        align-items: center;
        gap: 8px;

        .type {
          .el-tag {
            height: 24px;
            padding: 0 8px;
            display: flex;
            align-items: center;
          }
        }

        .ide {
          .el-tag {
            height: 24px;
            padding: 0 8px;
            display: flex;
            align-items: center;
          }
        }
      }
    }
  }

  .empty {
    width: 100%;
    height: 500px;
    display: flex;
    align-items: center;
    justify-content: center;

    .emptyDom {
      height: 300px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  }

  .selectIdeBox {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 10px;

    .ideItem {
      padding: 6px 12px;
      box-sizing: border-box;
      cursor: pointer;
      border-radius: 4px;
      transition: all 0.2s ease;

      &:hover {
        background-color: #f5f7fa;
      }

      &.selected-ide {
        background-color: #e6f3ff;
        border: 1px solid #409eff;
      }

      .el-tag {
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          transform: scale(1.05);
        }
      }
    }
  }
</style>
