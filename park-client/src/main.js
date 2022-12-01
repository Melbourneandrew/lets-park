import { createApp } from "vue";
import App from "./App.vue";
import router from "@/router"
import store from "@/store"

import { globalCookiesConfig } from "vue3-cookies";

globalCookiesConfig({
  expireTimes: "30d",
  secure: true,
  sameSite: "Strict",
});

createApp(App)
  .use(router)
  .use(store)
  .mount("#app");
