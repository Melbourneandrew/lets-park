<template>
  <div class="r-view">
    <router-view />
    <ErrorDisplay v-show="showErrorMessage"></ErrorDisplay>
  </div>
</template>
<script setup>
import { watch, computed } from "vue";
import { useStore } from "vuex";
import ErrorDisplay from "@/components/Error.vue";
const store = useStore();

const showErrorMessage = computed(() => store.state.errorMsg);
console.log(":)")
</script>
<style>
@import url("https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&display=swap");
* {
  font-family: "Montserrat", sans-serif;
  color: #2b2e3c;
}
html {
  background-color: #faf9f6;
}
body {
  padding: 0px;
  margin: 0px;
  overflow-x: hidden;
  width: 100%;
  -webkit-box-sizing: border-box;
  -moz-box-sizing: border-box;
  box-sizing: border-box;
}
#app {
  width: 100%;
  height: 100%;
}
.r-view {
  display: block;
  -webkit-overflow-scrolling: touch;
}

button {
  background-color: #f93232 !important;
  color: white !important;
  font-weight: bold !important;
  border-radius: 10px !important;
}
@media screen and (min-width: 860px) {
  .r-view {
    max-width: 860px;
    margin: auto;
    padding: 0;
  }
}

.image-cropper {
  width: 100px;
  height: 100px;
  position: relative;
  overflow: hidden;
  border-radius: 20%/20%;
  /* border: 2px solid #f00; */
}
/* Common img styles in web dev environments */
img {
  height: auto;
  max-width: 100%;
}
/* Center image inside of parent */
img.center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
/* For horizontal rectangles */
img.horizontal {
  height: 100%;
  width: auto;
  max-width: 9999px; /* max-content fall back */
  max-width: max-content;
}
</style>
