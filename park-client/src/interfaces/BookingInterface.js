import axios from "axios";
import checkError from "./utils/checkError";
const url = `${import.meta.env.VITE_API_URL}/api`;

export async function submitBooking(booking) {
  console.log(booking);
  const submitBookingRes = await axios
    .post(`${url}/new-booking`, { booking: booking })
    .catch(checkError);

  console.log(submitBookingRes);
  return submitBookingRes;
}
