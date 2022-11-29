import store from "../../store/index.js";

export default async function showError(errText) {
  console.log(errText)
  store.state.errorMsg = errText;
  setTimeout(() => (store.state.errorMsg = false), 5000);
  return;
}
