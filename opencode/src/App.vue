<script lang="ts" setup>
  import { onMounted, ref } from "vue";
  import setCodeDir from "./setCodeDir/index.vue";
  import setIde from "./setIde/index.vue";
  import OpenCode from "./opencode/index.vue";

  const route = ref("");
  const enterAction = ref({});

  onMounted(() => {
    window.utools.onPluginEnter(action => {
      console.log("🚀 ~ action:", action);
      route.value = action.code;
      enterAction.value = action;
    });
    window.utools.onPluginOut(isKill => {
      route.value = "";
    });
  });
</script>

<template>
  <div class="container">
    <template v-if="route === 'setCodeDir'">
      <setCodeDir :enterAction="enterAction"></setCodeDir>
    </template>
    <template v-if="route === 'setIde'">
      <setIde :enterAction="enterAction"></setIde>
    </template>
    <!-- opencode功能使用列表模式，不需要Vue组件渲染 -->
    <template v-if="route === 'opencode'">
      <OpenCode :enterAction="enterAction"></OpenCode>
    </template>
  </div>
</template>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', SimSun, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%);
  padding: 12px;
  box-sizing: border-box;
  border-radius: 8px;
}
</style>

