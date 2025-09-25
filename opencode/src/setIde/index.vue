<script setup>
  import { Search, Plus, Refresh, Edit, Delete } from '@element-plus/icons-vue';
  import { ElMessageBox, ElMessage } from 'element-plus';

  let ideList = ref([]);
  let cloumnData = ref([
    {
      prop: "name",
      label: "名称",
      columnType: "line"
    },
    {
      prop: "command",
      label: "命令",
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
      width: "200"
    }
  ]);
  let defaultIde = ref({});

  // 获取当前默认编辑器
  const getDefaultIde = () => {
    defaultIde.value = window.services.getDefaultIde();
    console.log("🚀 ~ getDefaultIde ~ defaultIde:", defaultIde);
  };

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
    ElMessageBox.confirm(
      '此操作将清空所有编辑器配置，同时也会清空项目中已配置的IDE。是否继续？',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
      .then(() => {
        ideList.value = [];
        window.services.resetIdeList();
        defaultIde.value = {};
        ElMessage({
          type: 'success',
          message: '编辑器配置已重置',
        });
      })
      .catch(() => {
        // 用户取消操作
        ElMessage({
          type: 'info',
          message: '已取消重置',
        });
      });
  };
  // 添加编辑器
  const addIde = () => {
    console.log("添加编辑器");
    editRow.value = {};
    isEdit.value = true;
  };

  // 编辑编辑器
  const edit = row => {
    console.log("🚀 ~ edit ~ row:", row);
    editRow.value = JSON.parse(JSON.stringify(row));
    isEdit.value = true;
  };
  // 删除编辑器
  const deleteItem = row => {
    ideList.value = ideList.value.filter(item => item.id !== row.id);
    if (row.isDefault) {
      defaultIde.value = {};
      window.services.setDefaultIde(JSON.stringify({}));
    }
    window.services.updateIdeList(JSON.stringify(ideList.value));
  };

  //   是否编辑
  let isEdit = ref(false);
  // 编辑的行
  let editRow = ref(null);
  // 保存
  const save = () => {
    if (editRow.value.isDefault) {
      window.services.setDefaultIde(JSON.stringify(editRow.value));
      defaultIde.value = editRow.value;
      ideList.value.map(item => {
        item.isDefault = false;
      });
    }
    if (editRow.value.id) {
      ideList.value = ideList.value.map(item =>
        item.id === editRow.value.id ? editRow.value : item
      );
    } else {
      ideList.value.push(editRow.value);
    }
    window.services.updateIdeList(JSON.stringify(ideList.value));
    nextTick(() => {
      isEdit.value = false;
      editRow.value = {};
    });
  };
  // 取消
  const cancel = () => {
    isEdit.value = false;
    editRow.value = {};
  };

  onMounted(() => {
    getIdeList();
    getDefaultIde();
  });
</script>

<template>
  <div class="setIde">
    <div class="operationRow">
      <div class="defaultIde">
        <span>当前默认编辑器：</span>
        <span class="defaultIdeName">
          {{ defaultIde?.name || "暂无默认编辑器" }}
        </span>
      </div>
      <div class="settings">
        <el-button
          type="primary"
          @click="getLocalIdeList"
          v-if="ideList.length === 0"
          :icon="Search"
        >
          检测本地编辑器
        </el-button>
        <el-button type="primary" @click="addIde" :icon="Plus">
          添加编辑器
        </el-button>
        <el-button @click="resetIdeList" :icon="Refresh">
          重置
        </el-button>
      </div>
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
        :height="440"
        :showPage="false"
        class="setIdeTable"
      >
        <template #operationcolumn="{ scope }">
          <div class="operationRow">
            <el-button size="small" @click="edit(scope)" :icon="Edit" type="primary" plain>
              编辑
            </el-button>
            <el-button size="small" @click="deleteItem(scope)" :icon="Delete" type="danger" plain>
              删除
            </el-button>
          </div>
        </template>
      </ShowTable>
    </template>
  </div>

  <!-- 弹框 -->
  <el-dialog v-model="isEdit" title="编辑编辑器" width="60%" center :destroy-on-close="true">
    <div class="dialog-content">
      <el-form :model="editRow" label-width="60px" class="edit-ide-form">
        <el-form-item label="名称">
          <el-input v-model="editRow.name" placeholder="请输入编辑器名称" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="editRow.explanation" placeholder="请输入说明" />
        </el-form-item>
        <el-form-item label="命令">
          <el-input v-model="editRow.command" placeholder="请输入启动命令" />
        </el-form-item>
        <el-form-item label="路径">
          <el-input v-model="editRow.path" placeholder="请输入可执行文件路径" />
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="editRow.isDefault" />
          <span class="default-tip">设为默认编辑器后，未指定编辑器的项目将使用此编辑器打开</span>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
  .setIde {
    width: 100%;
    height: 500px;
    margin: 0 auto;
    padding: 20px;
    padding-top: 0;
    box-sizing: border-box;

    .operationRow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-sizing: border-box;
      padding: 8px 20px 8px;
      padding-top:0;
      box-sizing: border-box;
      border-bottom: 1px solid #ebeef5;

      .settings {
        display: flex;
        align-items: center;
        justify-content: end;
        gap: 12px;
      }

      .defaultIde {
        font-size: 14px;

        .defaultIdeName {
          color: #409eff;
          font-weight: bold;
        }
      }
    }

    .empty {
      width: 100%;
      margin-top: 40px;
    }

    .setIdeTable {
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);

      .operationRow {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin: 0;
        padding: 5px 0;
        border-bottom:none

      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: center;
    gap: 12px;
  }

  .default-tip {
    margin-left: 10px;
    color: #909399;
    font-size: 12px;
  }

  .dialog-content {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .edit-ide-form {
    width: 90%;
  }
</style>
