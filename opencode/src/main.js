import { createApp } from "vue";
import "./main.css";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import App from "./App.vue";
createApp(App)
  .use(ElementPlus, { size: "small", zIndex: 3000,  })
  .mount("#app");
