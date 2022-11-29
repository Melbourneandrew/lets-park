const mongoose = require("mongoose");

const PropertySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true,
    },
    image:{
        type: String
    },
    parkingDurations:{
        type:[String],
        default: ["24hr"]
    }
})

module.exports = mongoose.model("Property", PropertySchema);
