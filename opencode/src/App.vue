<script lang="ts" setup>
  import { onMounted, ref } from "vue";
  import setCodeDir from "./setCodeDir/index.vue";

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
  <!-- <template v-if="route === 'setCodeDir'"> -->
    <setCodeDir :enterAction="enterAction"></setCodeDir>
  <!-- </template> -->
</template>
