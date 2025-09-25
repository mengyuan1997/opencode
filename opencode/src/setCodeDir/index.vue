<script setup>
  import { ElMessage } from "element-plus";
  import {
    FolderOpened,
    Delete,
    Edit,
    CircleClose,
    Check,
    Search,
    Document,
    Monitor,
    Menu
  } from '@element-plus/icons-vue';

  // 代码目录列表
  const codeDirs = ref([]);
  // 选择目录
  const openDir = () => {
    let codeDirsOld = codeDirs.value.length;
    const dirPath = window.utools.showOpenDialog({
      title: "选择文件夹",
      properties: ["openDirectory"]
    });
    if (dirPath && dirPath.length > 0) {
      const result = window.services.readDir(dirPath[0]);
      console.log("🚀 ~ openDir ~ result:", result);
      codeDirs.value = result;
      let message =
        result.length > 0
          ? `添加项目目录成功，共${result.length - codeDirsOld}个`
          : `未找到项目目录`;
      ElMessage({
        message,
        type: result.length > 0 ? "success" : "error"
      });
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
      prop: "type",
      label: "类型",
      columnType: "line"
    },
    {
      prop: "path",
      label: "路径",
      width: 200,
      columnType: "slot"
    },

    {
      prop: "ideName",
      label: "IDE",
      columnType: "line"
    },
    {
      prop: "operation",
      label: "操作",
      columnType: "slot",
      width: "200"
    }
  ]);

  // 打开目录
  const openPath = row => {
    window.services.openPath(row.path);
  };
  // 编辑
  const edit = row => {
    console.log(row);
    editRow.value = JSON.parse(JSON.stringify(row));
    isEdit.value = true;
  };
  // 删除
  const deleteItem = row => {
    codeDirs.value = codeDirs.value.filter(item => item.path !== row.path);
    window.services.updateCodeDirList(JSON.stringify(codeDirs.value));
  };

  // 是否编辑
  let isEdit = ref(false);
  // 编辑的行
  let editRow = ref(null);
  // 保存
  const save = () => {
    if (editRow.value.ide) {
      let ideName = ideList.value.find(
        item => item.command === editRow.value.ide
      ).name;
      let ideId = ideList.value.find(
        item => item.command === editRow.value.ide
      ).id;
      editRow.value.ideName = ideName;
      editRow.value.ideId = ideId;
    }

    codeDirs.value = codeDirs.value.map(item =>
      item.path === editRow.value.path ? editRow.value : item
    );
    window.services.updateCodeDirList(JSON.stringify(codeDirs.value));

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

  let ideList = ref([]);

  // 获取本地编辑器
  const getLocalIdeList = () => {
    ideList.value = window.services.getIdeList() || [];
    console.log("🚀 ~ getIdeList ~ ideList.value:", ideList.value);
  };

  onMounted(() => {
    getCodeDirList();
    getLocalIdeList();
  });
</script>

<template>
  <div class="setCodeDir">
    <div class="operationRow">
      <el-button type="primary" @click="openDir" size="default" :icon="FolderOpened">
        添加代码目录
      </el-button>
      <el-button type="danger" @click="resetCodeDirList" size="default" :icon="Delete">
        重置
      </el-button>
    </div>
    <el-empty
      description="暂无项目目录"
      v-if="codeDirs.length === 0"
      class="empty"
    />

    <template v-else>
      <ShowTable
        :cloumnData="cloumnData"
        :tableData="codeDirs"
        showIndex
        :height="440"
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

    <el-dialog v-model="isEdit" title="编辑项目目录" width="60%" center :destroy-on-close="true">
      <el-form :model="editRow" label-width="120px">
        <el-form-item label="名称">
          <el-input v-model="editRow.name" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="类型">
          <el-input v-model="editRow.type" placeholder="请输入项目类型" />
        </el-form-item>
        <el-form-item label="路径">
          <el-input v-model="editRow.path" placeholder="项目路径" disabled />
        </el-form-item>
        <el-form-item label="默认编辑器">
          <el-select
            v-model="editRow.ide"
            placeholder="请选择默认编辑器"
            popper-class="ideSelect"
            clearable
            no-data-text="暂无对应编辑器"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="item in ideList"
              :key="item.id"
              :label="item.name"
              :value="item.command"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取消</el-button>
          <el-button type="primary" @click="save">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<style lang="scss" scoped>
  .setCodeDir {
    width: 100%;
    height: 500px;
    margin: 0 auto;
    padding: 20px;
    padding-top: 0;
    box-sizing: border-box;

    .operationRow {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      box-sizing: border-box;
      padding: 8px 20px 8px;
      padding-top:0;
      box-sizing: border-box;
      border-bottom: 1px solid #ebeef5;
    }

    .empty {
      width: 100%;
      margin-top: 40px;
    }

    .setCodeDirTable {
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);

      .pathColumn {
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
        color: #409eff;
        padding: 0 8px;

        &:hover {
          text-decoration: underline;
        }
      }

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
    justify-content: flex-end;
    gap: 12px;
  }
</style>
<style>
  .ideSelect {
    max-height: 240px !important;
  }

  .el-table {
    border-radius: 8px;
    overflow: hidden;
  }
</style>
