import showError from "./showError.js";
export default async function checkError(error) {
  console.log(error);
  let err = "";
  if(error.response.data != undefined)
    err = error.response.data.e
  else err = error.message;

  showError(err);
  return;
}
