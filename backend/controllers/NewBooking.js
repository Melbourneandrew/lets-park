const Property = require("../models/Property.js");
const Booking = require("../models/Booking");

module.exports = async function NewBooking(req, res) {
  const booking = req.body.booking;
  console.log(
    "New booking for " +
      booking?.licensePlate +
      " at property " +
      booking?.property
  );
  try {
    validateBookingObject(booking);

    //check that property exists
    const property = await Property.findById(booking.property);
    if (property == null) throw "Property not in LPH database";

    //calculate expiration date
    let expirationDate = calculateExpiration(
      booking.parkingDuration.duration
    );
    booking.expiresAt = expirationDate;

    //create new booking
    const newBookingDocument = await Booking.create(booking);
    if (newBookingDocument == null)
      throw "Failed to create booking";
    console.log(newBookingDocument);
    return res
      .status(200)
      .json({ m: "success", expiresAt: expirationDate, location: property.name });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ e: error });
  }
};

function calculateExpiration(d) {
  console.log(d);
  let now = new Date();
  let nowMs = now.getTime();
  let duration = d;
  //remove the 'hr' from the end
  duration = duration.slice(0, duration.length - 2);
  //cast to integer
  duration = parseInt(duration);
  //convert to ms
  let durationMs = duration * 60 * 60 * 1000;
  //add to current ms
  let expirationMs = nowMs + durationMs;
  //get expiration date
  let expirationDate = new Date(expirationMs);
  return expirationDate;
}
function validateBookingObject(booking) {
  if (booking == null)
    throw "No booking information on request";
  if (booking.property == null)
    throw "No property id on request";
  if (booking.parkingDuration == null)
    throw "No parking duration on request";
  if (booking.clientName == null)
    throw "No client name on request";
  if (booking.clientPhoneNumber == null)
    throw "No client phone number on request";
  if (booking.clientEmail == null)
    throw "No client email on request";
  if (booking.licensePlate == null)
    throw "No license plate on request";

  return true;
}
