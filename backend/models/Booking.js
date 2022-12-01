const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    parkingDuration: {
      /* parkingDuration object form
        {
            duration: "<integer>hr",
            price: <integer>
        }
        */
      type: Object,
      required: true,
    },
    unitNumber: {
      type: String,
    },
    clientName: {
      type: String,
    },
    clientPhoneNumber: {
      type: String,
    },
    clientEmail: {
      type: String,
    },
    licensePlate: {
      type: String,
    },
    expiresAt: {
      type: Date,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model("Booking", BookingSchema);
