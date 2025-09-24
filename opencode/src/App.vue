<script lang="ts" setup>
  import { onMounted, ref } from "vue";
  import setCodeDir from "./setCodeDir/index.vue";
  import setIde from "./setIde/index.vue";

  const route = ref("");
  const enterAction = ref({});

  onMounted(() => {
    window.utools.onPluginEnter(action => {
      console.log("🚀 ~ action:", action)
      route.value = action.code;
      enterAction.value = action;
    });
    window.utools.onPluginOut(isKill => {
      route.value = "";
    });
  });
</script>

<template>
  <template v-if="route === 'setCodeDir'">
    <setCodeDir :enterAction="enterAction"></setCodeDir>
  </template>
  <template v-if="route === 'setIde'">
    <setIde :enterAction="enterAction"></setIde>
  </template>
  <!-- opencode功能使用列表模式，不需要Vue组件渲染 -->
  <template v-if="route === 'opencode'">
    <div style="display: none;">
      <!-- opencode功能通过列表模式处理，此处不渲染内容 -->
    </div>
  </template>
</template>
