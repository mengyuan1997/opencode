<script setup>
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
      width: "160"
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
    ideList.value = [];
    window.services.resetIdeList();
    defaultIde.value = {};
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
        >
          检测本地编辑器
        </el-button>
        <el-button type="primary" @click="addIde">添加编辑器</el-button>
        <el-button @click="resetIdeList">重置</el-button>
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
            <div class="edit" @click="edit(scope)">编辑</div>
            <div class="delete" @click="deleteItem(scope)">删除</div>
          </div>
        </template>
      </ShowTable>
    </template>
  </div>

  <!-- 弹框 -->
  <el-dialog v-model="isEdit" title="编辑" width="60%" center>
    <el-form :model="editRow" label-width="100px">
      <el-form-item label="名称">
        <el-input v-model="editRow.name" />
      </el-form-item>
      <el-form-item label="说明">
        <el-input v-model="editRow.explanation" />
      </el-form-item>
      <el-form-item label="命令">
        <el-input v-model="editRow.command" />
      </el-form-item>
      <el-form-item label="路径">
        <el-input v-model="editRow.path" />
      </el-form-item>
      <el-form-item label="是否设为默认">
        <el-switch v-model="editRow.isDefault" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="save">保存</el-button>
      <el-button @click="cancel">取消</el-button>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
  .setIde {
    width: 100%;
    height: 500px;
    margin: 0 auto;
    .operationRow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-sizing: border-box;
      height: 60px;
      padding: 0 20px;
      box-sizing: border-box;
      .settings {
        display: flex;
        align-items: center;
        justify-content: end;
      }
      .defaultIde {
        .defaultIdeName {
          color: #409eff;
        }
      }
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
