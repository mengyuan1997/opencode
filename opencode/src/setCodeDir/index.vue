<script setup>
  import { ElMessage } from "element-plus";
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
      label: "ide",
      columnType: "line"
    },
    {
      prop: "operation",
      label: "操作",
      columnType: "slot",
      width: "160"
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
      <el-button type="primary" @click="openDir">添加代码目录</el-button>
      <el-button type="danger" @click="resetCodeDirList">重置</el-button>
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
            <div class="edit" @click="edit(scope)">编辑</div>
            <div class="delete" @click="deleteItem(scope)">删除</div>
          </div>
        </template>
      </ShowTable>
    </template>

    <el-dialog v-model="isEdit" title="编辑" width="60%" center>
      <el-form :model="editRow" label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="editRow.name" />
        </el-form-item>
        <el-form-item label="类型">
          <el-input v-model="editRow.type" />
        </el-form-item>
        <el-form-item label="路径">
          <el-input v-model="editRow.path" disabled />
        </el-form-item>
        <el-form-item label="默认ied">
          <el-select
            v-model="editRow.ide"
            placeholder="请选择默认ied"
            popper-class="ideSelect"
            clearable
            no-data-text="暂无对应编辑器"
            filterable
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
        <el-button type="primary" @click="save">保存</el-button>
        <el-button @click="cancel">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<style lang="scss" scoped>
  .setCodeDir {
    width: 100%;
    height: 500px;
    margin: 0 auto;
    .operationRow {
      display: flex;
      align-items: center;
      float: right;
      box-sizing: border-box;
      height: 60px;
      padding: 0 20px;
      box-sizing: border-box;
    }
    .empty {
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
<style>
  .ideSelect {
    height: 160px !important;
  }
</style>
