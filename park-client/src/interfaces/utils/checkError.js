import showError from "./showError.js";
export default async function checkError(error) {
  console.log(error);
  let err = "";
  if (error.response)
    //api generated errors
    err = error.response.data.err;
  else if (error.request)
    //no response recieved
    err = error.message;
  //bad request
  else err = err.message;

  showError(err);
  return;
}
