//Get environment variables
const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../.env.dev"),
});

const Property = require("../models/Property.js");
const mongoose = require("mongoose");
mongoose.connect(process.env.MONGO_URI, () => {
  console.log("Connected to mongo db");
  main();
});
async function main() {
  console.log("Starting delete...");
  await Property.deleteMany();
  console.log("All properties deleted.");
  var images = setImages();
  var properties = setProperties();
  console.log(properties.length);
  console.log("Starting inserts...");
  for (let i = 0; i < properties.length; i++) {
    let rand = Math.floor(Math.random() * 7);
    let randomImage = images[rand];
    await Property.create({
      name: properties[i],
      address: "21 Park Lane Cir Toronto, ON 75080",
      image: randomImage,
    });
  }

  console.log("Finished");
  process.exit();
}

function setImages() {
  return [
    "",
    "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/c1a5b08a-ee15-49f1-18a8-cd03f388ab00/public",
    "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/e4a37969-8d82-4301-ca65-f5f396ad1000/public",
    "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/dd6865f5-5705-43e5-f7c8-7cece53ded00/public",
    "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/9f2dcc48-67d8-4b91-63f6-429142430600/public",
    "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/4253f922-6814-4cef-553a-457450e65500/public",
    "https://imagedelivery.net/tQa_QONPmkASFny9ZSDT4A/84025222-3c37-4a77-8c42-3068e6e60200/public",
  ];
}
function setProperties() {
  return [
    "2405 at Park Row",
    "2900 Broadmoor",
    "46Eleven",
    "Agave at Willow Creek",
    "Arlington Park Villas",
    "Arlo Apartments",
    "Ashton Apartments",
    "Atlas Crown Apartments",
    "Aura Benbrook",
    "Autumn Creek",
    "Avalon Apartments",
    "Avaya Garland",
    "Belterra Apartments",
    "Bridges at Deer Run Apartments",
    "Brownstone Village",
    "Cantera Crossing",
    "Casa Rosa",
    "Cedar Point",
    "Chapel Creek Apartments",
    "Clayton Pointe Apartments",
    "Colonial Apartment Homes",
    "Colony on Rochelle",
    "Cooper Park",
    "Creekside Village Apartment",
    "Cross Creek Apartment",
    "El Castillo Apartments",
    "Estancia Apartments on Audelia Rd.",
    "Estancia Estates",
    "Estrella at Seminary",
    "Fairway Apartments",
    "Fairway Greens Apartments",
    "Forest Glen MHC",
    "Four Seasons at Clear Creek",
    "Gateway Oaks",
    "Grant At Valley Ranch",
    "Hangar 19",
    "Hanover House",
    "Havenhurst",
    "Heather Stone",
    "Hidden Lakes Apartments",
    "Hillside Village Apartments",
    "Holden Green Townhomes",
    "Hunt club",
    "Indigo Apartments",
    "Ironwood Crossing",
    "Irving Oaks",
    "Josey Place",
    "Katy Village",
    "Keller Oaks Apartment",
    "La Finca",
    "La Hacienda",
    "La Ventana on Rochelle",
    "Lakedale",
    "Landings at Marine Creek",
    "Las Palmitas Apartments",
    "Los Robles Apartments",
    "Lucia",
    "M",
    "Macon Manor",
    "Marine Creek",
    "Mason Ridge Apartment Homes (Mesquite)",
    "Mercantile Square",
    "Meridian",
    "North Oak",
    "Oak Glen",
    "Oak Meadows",
    "Oak Park Apartments",
    "Oak Street Flats",
    "Oakway Apartments",
    "Oakwood Apartment",
    "Parkside Mansfield",
    "Pioneer House",
    "PR",
    "Quail Ridge",
    "Race Street Lofts",
    "Regency Apartments",
    "Regency Oaks / Flats on Handley",
    "Reserves at Quebec",
    "Rio / Autumn Chase",
    "River Park",
    "River Ranch",
    "RiverHill Luxury Apartment",
    "Rock Island",
    "Rolling Hills",
    "Saturn Square",
    "Sierra Vista",
    "Solaris",
    "Spanish Oaks",
    "St. Charles Place Apartments",
    "Sterling Crest",
    "Sterlingshire",
    "Stonebriar of Frisco Apartments",
    "Strawberry Hill Apartments",
    "Terraces on the Parkway",
    "Test prop",
    "The Aspen Apartments",
    "The Ava & Aria",
    "The Cassidy at western hills",
    "The Elliot",
    "The Heights North & South",
    "The Hudson Apartments",
    "The Marq",
    "The Mason (Fort Worth)",
    "The Mirabel Apartment",
    "The Ranch at Fossil Creek",
    "Thunderbird Apartments",
    "Ticknor Terrace",
    "Tides on Westcreek",
    "Timber Ridge Apartments",
    "Trinity Apartments (Irving)",
    "Trinity Heights Apartments",
    "Tuscany Square Apartments",
    "Valley Eatates",
    "View Point Apartment",
    "Village Oaks Condominiums",
    "Villas at Cantamar",
    "Villas Del Tesoro",
    "Vista on the Park",
    "Waterford on the Meadow",
    "Watermark Apartments",
    "Watertower villas",
    "Westover on 80 Apartments",
    "Willow Ridge",
    "Wilshire Manor",
    "Windchase Apartments",
    "Windham Chase",
    "Woodmont",
    "Woods Apartments",
  ];
}
