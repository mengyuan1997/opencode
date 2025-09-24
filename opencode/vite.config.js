import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// 引入
import AutoImport from "unplugin-auto-import/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      // 使用
      imports: ["vue", "vue-router", "pinia"],
      dts: "src/type/auto-import.d.ts",
      // 如有用到eslint记得加上写段，没有用到可以忽略
      eslintrc: {
        enabled: true
      }
    }),

  ],
  base: "./"
});
