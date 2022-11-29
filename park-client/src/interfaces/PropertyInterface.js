import axios from "axios";
import checkError from "./utils/checkError";
const url = `${import.meta.env.VITE_API_URL}/api`;

export async function searchProperties(searchTerm, batches = 1) {
  console.log(searchTerm)
  const searchResponse = await axios
    .get(`${url}/properties?search=${searchTerm}&batches=${batches}`)
    .catch(checkError);

  console.log(searchResponse);
  return searchResponse;
}
