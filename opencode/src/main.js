import { createApp } from "vue";
import "./main.css";
import "./styles/element-variables.scss";
import "./styles/global.scss";
import ElementPlus from "element-plus";
import 'element-plus/dist/index.css'
import v3ElpUi from "v3-elp-ui";
import App from "./App.vue";
createApp(App)
  .use(ElementPlus, { size: "small", zIndex: 3000,  })
  .use(v3ElpUi)
  .mount("#app");
