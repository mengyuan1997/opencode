<script setup>
import { onMounted, ref } from 'vue'
import HelloWorld from './components/HelloWorld.vue'
import Hello from './Hello/index.vue'
import Read from './Read/index.vue'
import Write from './Write/index.vue'
import OpenCode from './OpenCode/index.vue'
import Settings from './Settings/index.vue'

const route = ref('')
const enterAction = ref({})

onMounted(() => {
  window.utools.onPluginEnter((action) => {
    console.log('用户进入插件', action)
    enterAction.value = action
    route.value = action.code
  })

  window.utools.onPluginOut(() => {
    console.log('用户退出插件')
  })
})
</script>

<template>
  <template v-if="!route">
    <HelloWorld msg="Vite + Vue" />
  </template>
  
  <template v-if="route === 'hello'">
    <Hello :enterAction="enterAction"></Hello>
  </template>
  
  <template v-if="route === 'read'">
    <Read :enterAction="enterAction"></Read>
  </template>
  
  <template v-if="route === 'write'">
    <Write :enterAction="enterAction"></Write>
  </template>
  
  <template v-if="route === 'opencode'">
    <OpenCode :enterAction="enterAction"></OpenCode>
  </template>
  
  <template v-if="route === 'settings'">
    <Settings :enterAction="enterAction"></Settings>
  </template>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
