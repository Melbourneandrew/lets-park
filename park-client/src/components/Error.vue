<template>
  <div class="error">
    <p class="error-text">Error: {{ store.state.errorMsg }}</p>
  </div>
</template>

<script setup>
import { useStore } from "vuex";
const store = useStore();
</script>
<style scoped>
.error {
  width: 80%;
  max-height: 100px;
  padding-inline: 10px;
  background-color: darkred;
  position: fixed;
  left: 50%;
  transform: translate(-50%, -50%);
  bottom: 10px;
  border-radius: 5px;
  z-index:3
}
.error-text {
  color: white;
}
</style>
