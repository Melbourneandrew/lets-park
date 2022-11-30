const mongoose = require("mongoose");

const PropertySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  image: {
    type: String,
  },
  parkingDurations: {
    type: [Object],
    default: [
      {
        duration: "24hr",
        price: 3,
      },
    ],
  },
});

module.exports = mongoose.model("Property", PropertySchema);
