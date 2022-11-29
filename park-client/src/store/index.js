import { createStore } from "vuex";
import createPersistedState from "vuex-persistedstate";

export default createStore({
  state: {
    //displayed in app.vue. Set by utils/handleError.js
    errorMsg: "",
  },
  plugins: [createPersistedState()],
});
